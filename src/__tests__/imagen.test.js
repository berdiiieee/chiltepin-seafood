import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { fotoProps, fotoGrande } from '../utils/imagen';
import manifiesto from '../data/imagenes.json';
import { SUCURSALES } from '../config/negocio';

describe('imágenes responsivas', () => {
  it('arma el srcset con los anchos del manifiesto y deja el JPG de respaldo', () => {
    const p = fotoProps('/img/hero/carousel1.jpg', '100vw');
    expect(p.src).toBe('/img/hero/carousel1.jpg');
    expect(p.srcSet).toContain('/img/hero/carousel1-480.webp 480w');
    expect(p.sizes).toBe('100vw');
  });
  it('una URL desconocida (del panel) se deja intacta', () => {
    expect(fotoProps('https://cdn.ejemplo.com/foto.jpg')).toEqual({ src: 'https://cdn.ejemplo.com/foto.jpg' });
    expect(fotoGrande('https://cdn.ejemplo.com/foto.jpg')).toBe('https://cdn.ejemplo.com/foto.jpg');
  });
  it('el visor usa la versión más grande', () => {
    expect(fotoGrande('/img/hero/carousel1.jpg')).toMatch(/carousel1-\d+\.webp$/);
  });
  it('todos los archivos del manifiesto existen (si falla: corre `npm run imagenes`)', () => {
    for (const [src, anchos] of Object.entries(manifiesto)) {
      expect(existsSync(`public${src}`), src).toBe(true);
      for (const a of anchos) expect(existsSync(`public${src.replace(/\.jpe?g$/i, '')}-${a}.webp`), `${src} ${a}`).toBe(true);
    }
  });
  it('las fotos de las sucursales están en el manifiesto', () => {
    SUCURSALES.forEach(s => [...s.imagenes, s.portada, ...s.galeria].filter(f => typeof f === 'string').forEach(f => expect(manifiesto[f], f).toBeTruthy()));
  });
});
