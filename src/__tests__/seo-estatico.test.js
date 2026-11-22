import { describe, it, expect } from 'vitest';
import { normalizarSitio, sitemapXml, robotsTxt, urlCanonica, datosRestaurante, RUTAS_SITEMAP } from '../utils/seoEstatico';
import { SUCURSALES } from '../config/negocio';

const SITIO = 'https://chiltepin.com';

describe('dominio del sitio (VITE_SITE_URL)', () => {
  it('acepta el dominio con o sin "/" final', () => {
    expect(normalizarSitio('https://chiltepin.com')).toBe(SITIO);
    expect(normalizarSitio('  https://chiltepin.com/ ')).toBe(SITIO);
  });
  it('ignora lo vacío o lo que no es un dominio con http(s)', () => {
    expect(normalizarSitio('')).toBe('');
    expect(normalizarSitio(undefined)).toBe('');
    expect(normalizarSitio('chiltepin.com')).toBe('');
    expect(normalizarSitio('https://chiltepin.com/menu')).toBe('');
  });
});

describe('sitemap y robots.txt', () => {
  it('lista cada ruta pública con el dominio y la fecha', () => {
    const xml = sitemapXml(SITIO, '2026-11-22');
    expect(xml).toContain('<loc>https://chiltepin.com/</loc>');
    expect(xml).toContain('<loc>https://chiltepin.com/menu</loc>');
    SUCURSALES.forEach(s => expect(xml).toContain(`<loc>https://chiltepin.com/horarios/${s.id}</loc>`));
    expect(xml.match(/<url>/g)).toHaveLength(RUTAS_SITEMAP.length);
    expect(xml).toContain('<lastmod>2026-11-22</lastmod>');
  });
  it('escapa el & y deja fuera lo privado', () => {
    const xml = sitemapXml(SITIO, '2026-11-22');
    expect(xml).toContain('/eventos?tipo=catering');
    expect(xml).not.toMatch(/&(?!amp;|lt;|gt;)/);
    expect(xml).not.toContain('/delivery/pedido');
    expect(xml).not.toContain('/delivery/seguimiento');
  });
  it('robots.txt nombra el sitemap solo si hay dominio', () => {
    expect(robotsTxt(SITIO)).toContain('Sitemap: https://chiltepin.com/sitemap.xml');
    expect(robotsTxt('')).not.toContain('Sitemap');
    expect(robotsTxt('')).toContain('Allow: /');
  });
});

describe('canonical por página', () => {
  it('quita la diagonal final y los parámetros', () => {
    expect(urlCanonica(SITIO, '/')).toBe('https://chiltepin.com/');
    expect(urlCanonica(SITIO, '/menu/')).toBe('https://chiltepin.com/menu');
    expect(urlCanonica(SITIO, '/horarios/plaza-real', '?utm_source=x')).toBe('https://chiltepin.com/horarios/plaza-real');
  });
  it('catering es otra página y conserva su parámetro', () => {
    expect(urlCanonica(SITIO, '/eventos', '?tipo=catering')).toBe('https://chiltepin.com/eventos?tipo=catering');
    expect(urlCanonica(SITIO, '/eventos', '?tipo=privados')).toBe('https://chiltepin.com/eventos');
  });
});

describe('datos del restaurante para Google', () => {
  const datos = datosRestaurante(SITIO);
  it('una ficha Restaurant por sucursal', () => {
    expect(datos['@context']).toBe('https://schema.org');
    expect(datos['@graph']).toHaveLength(SUCURSALES.length);
    datos['@graph'].forEach(r => expect(r['@type']).toBe('Restaurant'));
  });
  it('dirección, coordenadas, teléfono y horario de Plaza Real', () => {
    const real = datos['@graph'].find(r => r.name === 'Chiltepin Plaza Real');
    expect(real.address).toMatchObject({ streetAddress: 'Politécnico Nacional 403, Huizache I', postalCode: '34170', addressLocality: 'Durango', addressCountry: 'MX' });
    expect(real.geo.latitude).toBeCloseTo(24.004647, 5);
    expect(real.geo.longitude).toBeCloseTo(-104.656951, 5);
    expect(real.telephone).toBe('+52 618 200 3865');
    expect(real.openingHoursSpecification[0]).toMatchObject({ opens: '11:30', closes: '19:30' });
    expect(real.openingHoursSpecification[0].dayOfWeek).toHaveLength(7);
    expect(real.image.startsWith(SITIO)).toBe(true);
  });
});
