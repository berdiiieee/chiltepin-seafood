import { describe, it, expect } from 'vitest';
import { clave, normalizarSecciones, normalizarPromos } from '../data/menuNormalizar';
import { sePuedePedir, esAlcohol, distanciaKm, sucursalParaUbicacion, dinero, catalogoPedido, importesDelServidor } from '../data/pedido';
import { indiceDia } from '../i18n/menu';

describe('normalizar menú del panel', () => {
  const panel = [
    { id: 1, name: 'Aguachile', items: [{ id: 10, name: 'Verde', price: '180', descripcion: ' Camarón ' }, { id: 11, name: 'Oculto', price: 1, disponible: false }] },
    { id: 2, name: 'Postres del día', items: [{ id: 20, name: 'Flan', price: 90 }] },
    { id: 3, name: 'Vacía', items: [] },
    { id: 4, name: 'Apagada', disponible: false, items: [{ id: 40, name: 'X', price: 1 }] },
  ];
  const secciones = normalizarSecciones(panel);

  it('oculta lo no disponible y las secciones vacías', () => {
    expect(secciones.map(s => s.nombre)).toEqual(['Aguachile', 'Postres del día']);
    expect(secciones[0].items.map(i => i.nombre)).toEqual(['Verde']);
  });
  it('limpia textos y convierte precios', () => {
    expect(secciones[0].items[0]).toMatchObject({ precio: 180, descripcion: 'Camarón' });
  });
  it('una sección conocida usa su ancla; una nueva sale con su nombre', () => {
    expect(secciones[0]).toMatchObject({ id: 'aguachile', conocida: true });
    expect(secciones[1]).toMatchObject({ id: 'postresdeldia', conocida: false, chip: 'Postres del día' });
  });
  it('tolera basura', () => {
    expect(normalizarSecciones(null)).toEqual([]);
    expect(normalizarPromos(undefined)).toEqual([]);
  });
  it('agrupa las promos por sucursal en el orden del sitio', () => {
    const grupos = normalizarPromos([
      { location: 'Plaza 450', day: 'Lun', desc: 'A', price: 10 },
      { location: 'Plaza Real', day: 'Lun', desc: 'B', price: 20 },
    ]);
    expect(grupos.map(g => g.location)).toEqual(['Plaza Real', 'Plaza 450']);
  });
  it('clave quita acentos y signos', () => {
    expect(clave('Tacos, Burros y Más')).toBe('tacosburrosymas');
  });
  it('reconoce los días en cualquier forma', () => {
    expect(indiceDia('Mié')).toBe(3);
    expect(indiceDia('Miércoles')).toBe(3);
    expect(indiceDia('dom')).toBe(0);
    expect(indiceDia('xyz')).toBe(-1);
  });
});

describe('resumen del checkout con los importes del servidor', () => {
  const locales = [
    { clave: 'p:2', importe: 130 },
    { clave: 'promo:1', importe: 65 },
  ];

  it('empareja por clave aunque el servidor cambie el orden', () => {
    const servidor = [{ clave: 'promo:1', importe: 70 }, { clave: 'p:2', importe: 140 }];
    expect(importesDelServidor(locales, servidor)).toEqual([140, 70]);
  });

  it('sin clave, empareja por posición', () => {
    expect(importesDelServidor(locales, [{ importe: 150 }, { importe: 65 }])).toEqual([150, 65]);
  });

  it('si el servidor no manda importe válido, se queda el de la vista previa', () => {
    expect(importesDelServidor(locales, [{ importe: 'x' }, {}])).toEqual([130, 65]);
  });

  it('si las líneas no coinciden (algo se agotó) o no hay cotización, no inventa importes', () => {
    expect(importesDelServidor(locales, [{ importe: 130 }])).toBeNull();
    expect(importesDelServidor(locales, undefined)).toBeNull();
  });
});

describe('reglas del pedido a domicilio', () => {
  it('no se piden bebidas con alcohol ni lo que el panel excluye', () => {
    expect(sePuedePedir({ id: 1, nombre: 'Verde', precio: 100 }, 'aguachile')).toBe(true);
    expect(sePuedePedir({ id: 2, nombre: 'Caguama', precio: 80, subcategoria: 'Cervezas' }, 'bebidas')).toBe(false);
    expect(sePuedePedir({ id: 3, nombre: 'Agua de jamaica', precio: 40, subcategoria: 'Bebidas sin Alcohol' }, 'bebidas')).toBe(true);
    expect(sePuedePedir({ id: 4, nombre: 'Verde', precio: 100, domicilio: false }, 'aguachile')).toBe(false);
    expect(sePuedePedir({ nombre: 'Sin id', precio: 100 }, 'aguachile')).toBe(false);
    expect(sePuedePedir({ id: 5, nombre: 'Gratis', precio: 0 }, 'aguachile')).toBe(false);
  });
  it('ante la duda, una bebida desconocida se trata como alcohol', () => {
    expect(esAlcohol({ nombre: 'Algo raro' }, 'bebidas')).toBe(true);
    expect(esAlcohol({ nombre: 'Algo raro', alcohol: false }, 'bebidas')).toBe(false);
  });
  it('el catálogo incluye solo las promos de hoy de la sucursal', () => {
    const promos = [{ location: 'Plaza Real', rows: [{ id: 1, day: 'Lun', desc: 'Lunes', price: 99 }, { id: 2, day: 'Mar', desc: 'Martes', price: 99 }] }];
    const mapa = catalogoPedido([], promos, 'plaza-real', 1);
    expect([...mapa.keys()]).toEqual(['promo:1']);
    expect(catalogoPedido([], promos, 'no-existe', 1).size).toBe(0);
  });
  it('distancia y zona de reparto', () => {
    expect(distanciaKm({ lat: 24, lng: -104 }, { lat: 24, lng: -104 })).toBe(0);
    expect(distanciaKm({ lat: 24, lng: -104 }, { lat: 25, lng: -104 })).toBeGreaterThan(110);
    const config = [{ id: 'plaza-real', radioKm: 5, ubicacion: { lat: 24, lng: -104 }, tarifas: [{ hastaKm: 2, costo: 30 }, { hastaKm: 5, costo: 50 }] }];
    expect(sucursalParaUbicacion({ lat: 24.01, lng: -104 }, config)).toMatchObject({ sucursal: 'plaza-real', envio: 30 });
    expect(sucursalParaUbicacion({ lat: 25, lng: -104 }, config)).toBeNull();
    expect(sucursalParaUbicacion({ lat: 24, lng: -104 }, [{ ...config[0], pausada: true }])).toBeNull();
  });
  it('formato de dinero', () => {
    expect(dinero(1250)).toBe('$1,250');
    expect(dinero(99.5)).toBe('$99.50');
  });
});
