// Genera las versiones WebP de las fotos del sitio (varios tamaños) y el manifiesto que usa
// src/utils/imagen.js para armar el srcset de cada <img>.
//   npm run imagenes
// Las fotos originales (.jpg/.jpeg en public/img) NO se tocan: siguen siendo el respaldo del <img> y la
// imagen que ven los buscadores. Los WebP se guardan al lado como <nombre>-<ancho>.webp y se versionan.
// Para agregar una foto: ponla en public/img, corre `npm run imagenes` y sube los archivos nuevos.
import { readdir, writeFile, stat, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publico = path.join(raiz, 'public');
const ANCHOS = [480, 800, 1200, 1600]; // además del ancho original, si es mayor que el último de estos
const CALIDAD = 88; // WebP: ~41 dB de PSNR frente al JPG original (no se distingue a simple vista); ~25 % menos peso a tamaño completo

async function* recorrer(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const ruta = path.join(dir, e.name);
    if (e.isDirectory()) yield* recorrer(ruta);
    else yield ruta;
  }
}

const manifiesto = {};
let bytesOrig = 0, bytesWebp = 0, archivos = 0;

for await (const archivo of recorrer(path.join(publico, 'img'))) {
  if (!/\.jpe?g$/i.test(archivo)) continue;
  // borra los WebP anteriores de esta foto (por si cambiaron los tamaños)
  const base = archivo.replace(/\.jpe?g$/i, '');
  const dirFoto = path.dirname(archivo);
  for (const f of await readdir(dirFoto)) {
    if (new RegExp(`^${path.basename(base).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-\\d+\\.webp$`).test(f)) await rm(path.join(dirFoto, f));
  }
  const img = sharp(archivo);
  const { width } = await img.metadata();
  const anchos = ANCHOS.filter(a => a < width);
  anchos.push(width);
  const clave = '/' + path.relative(publico, archivo).split(path.sep).join('/');
  manifiesto[clave] = anchos;
  bytesOrig += (await stat(archivo)).size;
  for (const a of anchos) {
    const salida = `${base}-${a}.webp`;
    await sharp(archivo).resize({ width: a, withoutEnlargement: true }).webp({ quality: CALIDAD, effort: 6, smartSubsample: true }).toFile(salida);
    archivos++;
    if (a === width) bytesWebp += (await stat(salida)).size;
  }
}

const ordenado = Object.fromEntries(Object.entries(manifiesto).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(
  path.join(raiz, 'src/data/imagenes.json'),
  JSON.stringify(ordenado, null, 2) + '\n',
);
const mb = n => (n / 1024 / 1024).toFixed(2) + ' MB';
console.log(`${Object.keys(ordenado).length} fotos, ${archivos} archivos WebP. A tamaño completo: ${mb(bytesOrig)} (JPG) → ${mb(bytesWebp)} (WebP)`);
