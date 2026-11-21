// Herramienta para preparar los videos del sitio en una Mac (AVFoundation, sin instalar nada).
// Los videos del iPhone vienen en HEVC, que Chrome en Windows a veces no reproduce: siempre exporta a H.264.
// Si el original es HDR (los 4K del iPhone suelen serlo), conviértelo PRIMERO con el conversor de Apple, que
// ajusta el tono; si no, sale lavado (más claro y sin color):
//   avconvert -p Preset3840x2160 -s original.mov -o original-sdr.mov
// y luego usa original-sdr.mov aquí. Comprueba el resultado contra la versión anterior antes de publicarlo.
// Ejemplo (Eventos, misma edición que la versión aprobada, recorte 2160x1440 centrado en el plato):
//   swift scripts/video.swift exportar untitled-sdr.mov public/video/eventos-servicio-alta.mp4 "0-1.6,4.4-5.93" 0 2160 1440 12000 0.30
// Ejemplo (video de cocina): swift scripts/video.swift exportar IMG_7984.MOV public/video/cocina-alta.mp4 1.0 6.0 1920 1080 7500
//   swift video.swift cuadros <video> <carpeta> <paso_s> <ancho>        -> JPGs cada paso_s segundos
//   swift video.swift exportar <video> <salida.mp4> <inicio_s|tramos> <duracion_s> <ancho> <alto> <kbps> [posY]
//        tramos: "0-1.6,4.4-5.93" une esos tramos en orden (entonces duracion_s se ignora)
//        -> H.264 High, sin audio, sin metadatos, con fast-start; recorta y escala (cover). posY (0 a 1, por
//           defecto 0.5) elige qué altura del video se conserva al recortar (0 = arriba, 1 = abajo).
import AVFoundation
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
func falla(_ m: String) -> Never { FileHandle.standardError.write((m + "\n").data(using: .utf8)!); exit(1) }
guard args.count >= 3 else { falla("uso: cuadros|exportar ...") }
let asset = AVURLAsset(url: URL(fileURLWithPath: args[2]))

func pistaVideo() async throws -> AVAssetTrack {
  guard let t = try await asset.loadTracks(withMediaType: .video).first else { falla("sin video") }
  return t
}

func guardarJPG(_ img: CGImage, _ ruta: String) {
  let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: ruta) as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, img, [kCGImageDestinationLossyCompressionQuality: 0.85] as CFDictionary)
  CGImageDestinationFinalize(dest)
}

let sem = DispatchSemaphore(value: 0)
Task {
  do {
    if args[1] == "cuadros" {
      let dir = args[3], paso = Double(args[4])!, ancho = Double(args[5])!
      let dur = try await asset.load(.duration).seconds
      let gen = AVAssetImageGenerator(asset: asset)
      gen.appliesPreferredTrackTransform = true
      gen.maximumSize = CGSize(width: ancho, height: ancho * 4)
      gen.requestedTimeToleranceBefore = .zero; gen.requestedTimeToleranceAfter = .zero
      var t = 0.0
      while t < dur {
        let (img, _) = try await gen.image(at: CMTime(seconds: t, preferredTimescale: 600))
        guardarJPG(img, "\(dir)/t\(String(format: "%05.1f", t)).jpg")
        t += paso
      }
      print("listo, duración \(dur)")
    } else if args[1] == "exportar" {
      let salida = URL(fileURLWithPath: args[3])
      // Tramos: "a-b,c-d" o un solo inicio + duración
      let tramos: [(Double, Double)] = args[4].contains("-")
        ? args[4].split(separator: ",").map { t in let p = t.split(separator: "-").map { Double($0)! }; return (p[0], p[1]) }
        : [(Double(args[4])!, Double(args[4])! + Double(args[5])!)]
      let inicio = 0.0, duracion = tramos.reduce(0) { $0 + $1.1 - $1.0 }
      let ancho = Int(args[6])!, alto = Int(args[7])!, kbps = Int(args[8])!
      let posY = args.count > 9 ? CGFloat(Double(args[9])!) : 0.5
      try? FileManager.default.removeItem(at: salida)
      let original = try await pistaVideo()
      let fps = try await original.load(.nominalFrameRate)
      // Composición con los tramos pegados uno tras otro (conserva la orientación del celular)
      let mezcla = AVMutableComposition()
      guard let pistaMezcla = mezcla.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) else { falla("sin pista") }
      var cursor = CMTime.zero
      for (a, b) in tramos {
        let rango = CMTimeRange(start: CMTime(seconds: a, preferredTimescale: 600), end: CMTime(seconds: b, preferredTimescale: 600))
        try pistaMezcla.insertTimeRange(rango, of: original, at: cursor)
        cursor = cursor + rango.duration
      }
      pistaMezcla.preferredTransform = try await original.load(.preferredTransform)
      let pista = pistaMezcla
      let reader = try AVAssetReader(asset: mezcla)
      reader.timeRange = CMTimeRange(start: CMTime(seconds: inicio, preferredTimescale: 600), duration: CMTime(seconds: duracion, preferredTimescale: 600))
      // Composición: aplica la rotación del celular y escala tipo "cover" al tamaño pedido
      let comp = try await AVMutableVideoComposition.videoComposition(with: mezcla, applyingCIFiltersWithHandler: { req in
        let src = req.sourceImage
        let e = max(CGFloat(ancho) / src.extent.width, CGFloat(alto) / src.extent.height)
        var img = src.transformed(by: CGAffineTransform(scaleX: e, y: e))
        // CoreImage mide y desde abajo: posY 0 (arriba) conserva la parte alta de la imagen
        let dx = (img.extent.width - CGFloat(ancho)) / 2 - img.extent.minX, dy = (img.extent.height - CGFloat(alto)) * (1 - posY) - img.extent.minY
        img = img.transformed(by: CGAffineTransform(translationX: -dx, y: -dy)).cropped(to: CGRect(x: 0, y: 0, width: ancho, height: alto))
        req.finish(with: img, context: nil)
      })
      comp.renderSize = CGSize(width: ancho, height: alto)
      let out = AVAssetReaderVideoCompositionOutput(videoTracks: [pista], videoSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
      out.videoComposition = comp
      reader.add(out)
      let writer = try AVAssetWriter(outputURL: salida, fileType: .mp4)
      writer.shouldOptimizeForNetworkUse = true
      let entrada = AVAssetWriterInput(mediaType: .video, outputSettings: [
        AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: ancho, AVVideoHeightKey: alto,
        AVVideoCompressionPropertiesKey: [
          AVVideoAverageBitRateKey: kbps * 1000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
          AVVideoMaxKeyFrameIntervalKey: Int(fps.rounded()) * 2, AVVideoExpectedSourceFrameRateKey: Int(fps.rounded()),
        ],
      ])
      entrada.expectsMediaDataInRealTime = false
      writer.add(entrada)
      reader.startReading(); writer.startWriting()
      writer.startSession(atSourceTime: CMTime(seconds: inicio, preferredTimescale: 600))
      while true {
        while !entrada.isReadyForMoreMediaData { try await Task.sleep(nanoseconds: 2_000_000) }
        guard let muestra = out.copyNextSampleBuffer() else { break }
        entrada.append(muestra)
      }
      entrada.markAsFinished()
      await writer.finishWriting()
      if writer.status != .completed { falla("error: \(String(describing: writer.error))") }
      let tam = (try FileManager.default.attributesOfItem(atPath: salida.path)[.size] as! NSNumber).intValue
      print("ok \(ancho)x\(alto) \(duracion)s \(kbps)kbps -> \(tam / 1024) KB")
    }
  } catch { falla("error: \(error)") }
  sem.signal()
}
sem.wait()
