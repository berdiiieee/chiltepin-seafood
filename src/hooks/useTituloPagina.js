import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useT } from '../context/Preferencias';
import { buscarSucursal } from '../config/negocio';
import { PEDIDOS_ACTIVOS, SITIO_URL } from '../config/api';
import { urlCanonica } from '../utils/seoEstatico';

// SEO por página: título, meta description y og:title/og:description distintos en cada ruta (y en el idioma
// elegido), y noindex en lo que no debe aparecer en Google (404, pedidos, seguimiento). Se llama una sola vez
// desde App.jsx. Los textos viven en el bloque `seo` de los diccionarios (src/i18n/es.js / en.js).
// Las rutas inventadas responden 200 por el rewrite de Vercel; por eso la 404 lleva noindex.
// Las rutas de pedidos solo existen con VITE_PEDIDOS encendido; apagado (producción), muestran la 404 y se
// tratan como tal (título de la 404 y noindex), no como "Términos de venta" indexable.
const FIJAS = {
  '/': ['inicio'],
  '/menu': ['menu'],
  '/horarios': ['sucursales'],
  '/delivery': ['delivery'],
  ...(PEDIDOS_ACTIVOS ? { '/delivery/pedido': ['pedido', true], '/terminos-de-venta': ['terminos'] } : {}),
  '/acerca': ['acerca'],
  '/contacto': ['contacto'],
  '/boletin': ['boletin'],
  '/aviso-de-privacidad': ['privacidad'],
};

/** { clave, vars, noindex } de la ruta actual; `clave` apunta a `seo.<clave>` en los diccionarios. */
export function seoDeRuta(pathname, search = '') {
  const ruta = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (FIJAS[ruta]) return { clave: FIJAS[ruta][0], vars: {}, noindex: !!FIJAS[ruta][1] };
  if (ruta === '/eventos') {
    const catering = new URLSearchParams(search).get('tipo') === 'catering';
    return { clave: catering ? 'catering' : 'eventosPrivados', vars: {}, noindex: false };
  }
  const detalle = ruta.match(/^\/horarios\/([^/]+)$/);
  if (detalle) {
    const s = buscarSucursal(detalle[1]);
    if (s) return { clave: 'sucursal', vars: { sucursal: s.nombre, corto: s.nombreCorto }, noindex: false };
  }
  if (PEDIDOS_ACTIVOS && /^\/delivery\/seguimiento\/[^/]+$/.test(ruta)) return { clave: 'seguimiento', vars: {}, noindex: true };
  return { clave: 'noEncontrada', vars: {}, noindex: true };
}

function ponerMeta(selector, atributos, contenido) {
  let m = document.head.querySelector(selector);
  if (!m) {
    m = document.createElement('meta');
    Object.entries(atributos).forEach(([k, v]) => m.setAttribute(k, v));
    document.head.appendChild(m);
  }
  m.setAttribute('content', contenido);
}

export function useTituloPagina() {
  const { pathname, search } = useLocation();
  const { t, idioma } = useT();

  useEffect(() => {
    const { clave, vars, noindex } = seoDeRuta(pathname, search);
    const titulo = t(`seo.${clave}.titulo`, vars);
    const descripcion = t(`seo.${clave}.descripcion`, vars);
    document.title = titulo;
    ponerMeta('meta[name="description"]', { name: 'description' }, descripcion);
    ponerMeta('meta[property="og:title"]', { property: 'og:title' }, titulo);
    ponerMeta('meta[property="og:description"]', { property: 'og:description' }, descripcion);
    const robots = document.head.querySelector('meta[name="robots"][data-seo]');
    if (noindex) ponerMeta('meta[name="robots"][data-seo]', { name: 'robots', 'data-seo': '' }, 'noindex, nofollow');
    else robots?.remove();
    // Canonical por página, solo con dominio (VITE_SITE_URL) y en lo indexable
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (SITIO_URL && !noindex) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', urlCanonica(SITIO_URL, pathname, search));
    } else canonical?.remove();
  }, [pathname, search, t, idioma]);
}
