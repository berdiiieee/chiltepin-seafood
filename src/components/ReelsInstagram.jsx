import { useEffect, useRef, useState } from 'react';
import { INSTAGRAM } from '../config/negocio';
import { POSTS_INSTAGRAM } from '../data/instagram';
import { useT } from '../context/Preferencias';
import { useEsMovil, useEsTablet } from '../hooks/useEsMovil';

// Elige n al azar sin repetir
const alAzar = (lista, n) => [...lista].sort(() => Math.random() - 0.5).slice(0, n);

// Embed oficial de Instagram (iframe). Se carga al acercarse la sección (una pantalla antes), sin botón.
const ReelsInstagram = () => {
  const [posts] = useState(() => alAzar(POSTS_INSTAGRAM, 3));
  const { t } = useT();
  const seccion = useRef(null);
  const [cargar, setCargar] = useState(false);
  const [listos, setListos] = useState({});
  // Celular: una sola publicación; tablet: dos (tres columnas quedaban más angostas que el embed de
  // Instagram, ~326 px). Las que no se ven tampoco se cargan.
  const esMovil = useEsMovil();
  const esTablet = useEsTablet();
  const visibles = posts.slice(0, esMovil ? 1 : esTablet ? 2 : 3);
  // En celular y tablet cada marco toma la altura real que avisa Instagram (no se corta abajo)
  const alturaReal = esMovil || esTablet;

  // Instagram avisa la altura real de cada publicación (mensaje "MEASURE"); en celular el marco
  // toma esa altura para no cortar la parte de abajo (likes y "View more on Instagram")
  const marcos = useRef({});
  const [alturas, setAlturas] = useState({});
  useEffect(() => {
    const onMensaje = e => {
      if (!/^https:\/\/www\.instagram\.com$/.test(e.origin) || typeof e.data !== 'string') return;
      let msg;
      try { msg = JSON.parse(e.data); } catch { return; }
      const alto = msg?.type === 'MEASURE' ? Number(msg.details?.height) : 0;
      if (!alto) return;
      const codigo = Object.keys(marcos.current).find(c => marcos.current[c]?.contentWindow === e.source);
      if (codigo) setAlturas(a => (a[codigo] === alto ? a : { ...a, [codigo]: alto }));
    };
    window.addEventListener('message', onMensaje);
    return () => window.removeEventListener('message', onMensaje);
  }, []);

  // Empieza a cargar cuando la sección está a una pantalla de distancia: ya está lista al llegar
  // y quien no baja hasta aquí nunca descarga nada de instagram.com
  useEffect(() => {
    if (cargar) return undefined;
    const el = seccion.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setCargar(true); return undefined; }
    const obs = new IntersectionObserver(entradas => {
      if (entradas.some(e => e.isIntersecting)) { setCargar(true); obs.disconnect(); }
    }, { rootMargin: '0px 0px 900px 0px' });
    obs.observe(el);
    return () => obs.disconnect();
  }, [cargar]);
  return (
    <section className="reels" ref={seccion} aria-label={t('instagram.aria')}>
      <div className="seccion-cabecera">
        <div>
          <p className="eyebrow">Instagram</p>
          <h2 className="titulo-seccion">{t('instagram.titulo')}</h2>
        </div>
        <a className="link-flecha" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">{INSTAGRAM.usuario}</a>
      </div>
      <div className="reels-fila">
        {visibles.map(r => (
          <div
            className={`reel${listos[r.codigo] ? ' listo' : ''}`}
            key={r.codigo}
            style={alturaReal && alturas[r.codigo] ? { height: alturas[r.codigo] } : undefined}
          >
            {cargar && <iframe
              ref={el => { marcos.current[r.codigo] = el; }}
              onLoad={() => setListos(l => ({ ...l, [r.codigo]: true }))}
              src={`https://www.instagram.com/${r.tipo}/${r.codigo}/embed`}
              title={t('instagram.iframe')}
              loading="eager"
              // Sin scroll propio: la rueda del mouse sigue moviendo la página aunque pases por encima
              scrolling="no"
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
            />}
          </div>
        ))}
      </div>
      <p className="reels-nota">{t('instagram.nota')} <a href="/aviso-de-privacidad">{t('instagram.notaEnlace')}</a>.</p>
    </section>
  );
};

export default ReelsInstagram;
