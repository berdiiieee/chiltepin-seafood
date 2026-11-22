// SEO que depende del dominio final (VITE_SITE_URL): sitemap, robots.txt, canonical y los datos del restaurante
// para Google (schema.org/Restaurant). Son funciones puras: las usa vite.config.js al compilar (Node) y
// useTituloPagina en el navegador. Sin dominio no se genera nada y el sitio queda como antes.
import { HORARIO, SUCURSALES, INSTAGRAM, FACEBOOK } from '../config/negocio.js';

/** 'https://chiltepin.com/' -> 'https://chiltepin.com'. Vacío o sin http(s) -> '' (no se genera nada). */
export function normalizarSitio(valor) {
  const url = String(valor ?? '').trim().replace(/\/+$/, '');
  return /^https?:\/\/[^\s/]+$/i.test(url) ? url : '';
}

// Rutas públicas que van al sitemap. Las de pedidos, seguimiento y la 404 no (llevan noindex).
export const RUTAS_SITEMAP = [
  '/',
  '/menu',
  '/horarios',
  ...SUCURSALES.map(s => `/horarios/${s.id}`),
  '/eventos',
  '/eventos?tipo=catering',
  '/delivery',
  '/acerca',
  '/contacto',
  '/boletin',
  '/aviso-de-privacidad',
];

const escaparXml = (texto) => texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** sitemap.xml con las rutas públicas; `fecha` (YYYY-MM-DD) va en lastmod. */
export function sitemapXml(sitio, fecha) {
  const urls = RUTAS_SITEMAP.map(ruta => {
    const loc = escaparXml(ruta === '/' ? `${sitio}/` : `${sitio}${ruta}`);
    return `  <url><loc>${loc}</loc>${fecha ? `<lastmod>${fecha}</lastmod>` : ''}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

/** robots.txt: todo permitido y, con dominio, la dirección del sitemap. */
export function robotsTxt(sitio) {
  return `User-agent: *\nAllow: /\n${sitio ? `\nSitemap: ${sitio}/sitemap.xml\n` : ''}`;
}

/** URL canónica de una ruta: sin "/" final y sin parámetros, salvo el de catering (es otra página). */
export function urlCanonica(sitio, pathname, search = '') {
  const ruta = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const catering = ruta === '/eventos' && new URLSearchParams(search).get('tipo') === 'catering';
  return `${sitio}${ruta === '/' ? '/' : ruta}${catering ? '?tipo=catering' : ''}`;
}

// Latitud y longitud de la sucursal, tomadas del mapa de Google Maps que ya usa el sitio (!2d = lng, !3d = lat)
function coordenadas(mapaEmbed) {
  const m = String(mapaEmbed).match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/);
  if (!m) return undefined;
  const redondear = n => Math.round(Number(n) * 1e6) / 1e6;
  return { '@type': 'GeoCoordinates', latitude: redondear(m[2]), longitude: redondear(m[1]) };
}

// "Huizache I, 34170 Durango, Dgo." -> colonia, código postal, ciudad y estado
function direccion([calle, resto]) {
  const [colonia, ciudadCp, estado] = resto.split(',').map(p => p.trim());
  const cp = ciudadCp?.match(/\d{5}/)?.[0];
  const ciudad = ciudadCp?.replace(/\d{5}/, '').trim();
  return {
    '@type': 'PostalAddress',
    streetAddress: `${calle}, ${colonia}`,
    addressLocality: ciudad || 'Durango',
    addressRegion: (estado || 'Dgo.').replace(/\.$/, ''),
    ...(cp ? { postalCode: cp } : {}),
    addressCountry: 'MX',
  };
}

const DIAS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Datos de las sucursales para Google (JSON-LD schema.org/Restaurant), todo sacado de negocio.js. */
export function datosRestaurante(sitio) {
  return {
    '@context': 'https://schema.org',
    '@graph': SUCURSALES.map(s => ({
      '@type': 'Restaurant',
      '@id': `${sitio}/horarios/${s.id}#restaurante`,
      name: s.nombre,
      url: `${sitio}/horarios/${s.id}`,
      telephone: `+52 ${s.telefono}`,
      image: `${sitio}${s.portada}`,
      servesCuisine: 'Mariscos',
      menu: `${sitio}/menu`,
      acceptsReservations: true,
      address: direccion(s.direccion),
      ...(coordenadas(s.mapaEmbed) ? { geo: coordenadas(s.mapaEmbed) } : {}),
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DIAS, opens: HORARIO.abre, closes: HORARIO.cierra }],
      sameAs: [INSTAGRAM.url, FACEBOOK.url],
    })),
  };
}
