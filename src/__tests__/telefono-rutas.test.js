import { describe, it, expect } from 'vitest';
import { soloDigitos, telefonoValido } from '../utils/telefono';
import { toPath } from '../routes';

describe('teléfono', () => {
  it('quita todo lo que no sea dígito', () => {
    expect(soloDigitos('(618) 200-3865')).toBe('6182003865');
    expect(soloDigitos('618 200 3865')).toBe('6182003865');
    expect(soloDigitos(undefined)).toBe('');
  });
  it('valida exactamente 10 dígitos', () => {
    expect(telefonoValido('6182003865')).toBe(true);
    expect(telefonoValido('618200386')).toBe(false);
    expect(telefonoValido('61820038650')).toBe(false);
    expect(telefonoValido('618200386a')).toBe(false);
  });
});

describe('rutas', () => {
  it('convierte las claves viejas en URLs reales', () => {
    expect(toPath('home')).toBe('/');
    expect(toPath('menu')).toBe('/menu');
    expect(toPath('acercade')).toBe('/acerca');
    expect(toPath('eventos?tipo=catering')).toBe('/eventos?tipo=catering');
    expect(toPath('horarioyubicacion?sucursal=450')).toBe('/horarios/plaza-450');
  });
  it('deja pasar rutas completas y manda lo desconocido al inicio', () => {
    expect(toPath('/delivery/pedido')).toBe('/delivery/pedido');
    expect(toPath('no-existe')).toBe('/');
  });
});
