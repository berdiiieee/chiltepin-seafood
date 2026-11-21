import { useEffect, useRef, useState } from 'react';

// Pantallas grandes (monitores de 1600 px o más): versión de más calidad del video, si existe.
const ANCHO_ALTA = '(min-width: 1600px)';
const pantallaGrande = () => typeof window !== 'undefined' && !!window.matchMedia?.(ANCHO_ALTA).matches;

const sinMovimiento = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Video corto de ambiente: sin sonido, en loop, sin controles. No descarga nada hasta que está por
// entrar en pantalla, se pausa cuando sale y, con "reducir movimiento", se queda en la portada (poster).
// `srcAlta` (opcional): archivo de más calidad solo para pantallas grandes; celulares y laptops bajan `src`.
export default function VideoLoop({ src, srcAlta, poster, className = '', label }) {
  const ref = useRef(null);
  const [cerca, setCerca] = useState(false);
  const [quieto] = useState(sinMovimiento);
  const [archivo] = useState(() => (srcAlta && pantallaGrande() ? srcAlta : src));

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setCerca(true); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setCerca(true);
        // Ya cargado: al volver a la pantalla sigue donde iba
        if (!quieto && v.currentSrc) v.play().catch(() => { /* se queda la portada */ });
      } else if (v.currentSrc) {
        v.pause();
      }
    }, { rootMargin: '200px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, [quieto]);

  return (
    <video
      ref={ref}
      className={className}
      src={cerca ? archivo : undefined}
      data-calidad={srcAlta && archivo === srcAlta ? 'alta' : undefined}
      poster={poster}
      autoPlay={cerca && !quieto}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      disablePictureInPicture
    />
  );
}
