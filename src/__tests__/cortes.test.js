import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { ANCHO_MOVIL, ANCHO_TABLET, CONSULTA_MOVIL, CONSULTA_TABLET, CONSULTA_HAMBURGUESA } from '../utils/cortes';

const css = ['src/css/styles.css', 'src/css/components.css'].map(f => readFileSync(f, 'utf8')).join('\n');

describe('cortes de diseño (CSS y JS iguales)', () => {
  it('los cortes del JS existen en el CSS', () => {
    expect(css).toContain(`@media (max-width: ${ANCHO_MOVIL}px)`);
    expect(css).toContain(`@media (max-width: ${ANCHO_TABLET}px)`);
    expect(css).toContain(`@media (min-width: ${ANCHO_TABLET + 1}px)`);
  });
  it('las consultas no se enciman ni dejan huecos', () => {
    expect(CONSULTA_MOVIL).toBe('(max-width: 700px)');
    expect(CONSULTA_TABLET).toBe('(min-width: 701px) and (max-width: 1100px)');
    expect(CONSULTA_HAMBURGUESA).toBe('(max-width: 1100px)');
  });
  it('el minificador no se come `backdrop-filter: none` (con el prefijo -webkit- a mano lo borraba y el menú se cortaba)', () => {
    expect(css).not.toMatch(/backdrop-filter:\s*none;\s*-webkit-backdrop-filter:\s*none/);
  });
});
