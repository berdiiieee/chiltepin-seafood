import { describe, it, expect } from 'vitest';
import es from '../i18n/es';
import en from '../i18n/en';
import { mensajeError } from '../api/errores';
import { seoDeRuta } from '../hooks/useTituloPagina';

const hojas = (o, p = '') => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === 'object' && !Array.isArray(v) ? hojas(v, `${p}${k}.`) : [[`${p}${k}`, v]]);
const vars = (v) => (typeof v === 'string' ? [...v.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',') : '');

describe('diccionarios', () => {
  const dEs = new Map(hojas(es));
  const dEn = hojas(en).filter(([k]) => !k.startsWith('menu.subgrupos.') && !k.startsWith('menu.secciones.') && !k.startsWith('menu.chips.'));
  it('toda clave en inglés existe en español (sin erratas)', () => {
    const sobran = dEn.map(([k]) => k).filter(k => !dEs.has(k));
    expect(sobran).toEqual([]);
  });
  it('la traducción usa las mismas {variables} que el original', () => {
    const mal = dEn.filter(([k, v]) => dEs.has(k) && vars(v) !== vars(dEs.get(k))).map(([k]) => k);
    expect(mal).toEqual([]);
  });
  it('todas las páginas tienen título y descripción para el SEO', () => {
    const claves = Object.keys(es.seo);
    claves.forEach(c => { expect(es.seo[c].titulo).toBeTruthy(); expect(es.seo[c].descripcion).toBeTruthy(); });
    expect(Object.keys(en.seo).sort()).toEqual(claves.sort());
  });
});

describe('SEO por ruta', () => {
  it('cada ruta pública apunta a un texto que existe', () => {
    ['/', '/menu', '/horarios', '/horarios/plaza-real', '/delivery', '/acerca', '/contacto', '/boletin', '/aviso-de-privacidad', '/eventos', '/eventos?tipo=catering', '/no-existe']
      .forEach(r => {
        const [ruta, q = ''] = r.split('?');
        const { clave } = seoDeRuta(ruta, q ? `?${q}` : '');
        expect(es.seo[clave], r).toBeTruthy();
      });
  });
  it('lo que no existe lleva noindex', () => {
    expect(seoDeRuta('/no-existe').noindex).toBe(true);
    expect(seoDeRuta('/horarios/otra').noindex).toBe(true);
    expect(seoDeRuta('/menu').noindex).toBe(false);
  });
  it('eventos distingue privados de catering', () => {
    expect(seoDeRuta('/eventos', '?tipo=catering').clave).toBe('catering');
    expect(seoDeRuta('/eventos', '').clave).toBe('eventosPrivados');
  });
});

describe('mensajes de error de formularios', () => {
  const t = (k, v) => `${k}${v?.telefono ? `|${v.telefono}` : ''}`;
  it('un mensaje escrito para el cliente se muestra en español', () => {
    expect(mensajeError({ codigo: 'duplicado', message: 'Este correo ya está suscrito' }, t, 'es')).toBe('Este correo ya está suscrito.');
  });
  it('un mensaje técnico del backend se cambia por el genérico', () => {
    const m = mensajeError({ codigo: 'datos', message: 'property idioma should not exist' }, t, 'es');
    expect(m).toContain('formularios.errores.datos');
    expect(m).not.toContain('property');
  });
  it('en inglés siempre es el texto propio', () => {
    expect(mensajeError({ codigo: 'duplicado', message: 'Este correo ya está suscrito' }, t, 'en')).toBe('formularios.errores.duplicado');
  });
  it('sin código se trata como error del servidor y sugiere llamar', () => {
    expect(mensajeError({}, t, 'es', { telefono: '618' })).toContain('formularios.errores.servidor');
    expect(mensajeError({}, t, 'es', { telefono: '618' })).toContain('618');
  });
});
