import { describe, it, expect } from 'vitest';
import {
  aMinutos, formatoHora, ahoraEnDurango, estadoHorario, horasDeReservacion,
  sumarDias, sumarMeses, diaDeSemana, ultimoDiaReservable, indiceHoy, ventanaDePedidos,
} from '../utils/horario';

// Durango = America/Monterrey, UTC-6 todo el año (sin horario de verano).
const utc = (iso) => new Date(iso);

describe('horas', () => {
  it('convierte a minutos', () => {
    expect(aMinutos('00:00')).toBe(0);
    expect(aMinutos('11:30')).toBe(690);
  });
  it('formatea en español e inglés', () => {
    expect(formatoHora('19:30')).toBe('7:30 p. m.');
    expect(formatoHora('11:30')).toBe('11:30 a. m.');
    expect(formatoHora('12:00')).toBe('12:00 p. m.');
    expect(formatoHora('00:15')).toBe('12:15 a. m.');
    expect(formatoHora('19:30', 'en')).toBe('7:30 PM');
  });
  it('las horas de reservación van de 11:30 a 18:30 cada 30 min', () => {
    const h = horasDeReservacion();
    expect(h[0]).toBe('11:30');
    expect(h.at(-1)).toBe('18:30');
    expect(h).toHaveLength(15);
  });
});

describe('hora de Durango (no la del visitante)', () => {
  it('18:00 UTC es mediodía en Durango', () => {
    expect(ahoraEnDurango(utc('2026-11-21T18:00:00Z'))).toEqual({ fecha: '2026-11-21', minutos: 720 });
  });
  it('en la madrugada UTC todavía es el día anterior en Durango', () => {
    expect(ahoraEnDurango(utc('2026-11-22T03:30:00Z'))).toEqual({ fecha: '2026-11-21', minutos: 21 * 60 + 30 });
  });
  it('en verano sigue siendo UTC-6 (sin horario de verano)', () => {
    expect(ahoraEnDurango(utc('2026-07-01T18:00:00Z')).minutos).toBe(720);
  });
  it('abierto, antes de abrir y después de cerrar', () => {
    expect(estadoHorario(utc('2026-11-21T18:00:00Z')).abierto).toBe(true);
    const temprano = estadoHorario(utc('2026-11-21T15:00:00Z')); // 9:00
    expect(temprano).toMatchObject({ abierto: false, detalle: 'estado.abrimosHoy' });
    const tarde = estadoHorario(utc('2026-11-22T02:00:00Z')); // 20:00
    expect(tarde).toMatchObject({ abierto: false, detalle: 'estado.abrimosManana' });
  });
  it('indiceHoy usa el día de Durango', () => {
    // sábado 21 nov 2026 a las 21:30 en Durango = domingo 22 en UTC
    expect(indiceHoy(utc('2026-11-22T03:30:00Z'))).toBe(6);
  });
});

describe('fechas', () => {
  it('suma días sin que el cambio de horario mueva el día', () => {
    expect(sumarDias('2026-11-21', 60)).toBe('2027-01-20');
    expect(sumarDias('2026-03-07', 1)).toBe('2026-03-08');
  });
  it('suma meses y recorta al último día del mes', () => {
    expect(sumarMeses('2026-11-21', 1)).toBe('2026-12-21');
    expect(sumarMeses('2026-01-31', 1)).toBe('2026-02-28');
    expect(sumarMeses('2028-01-31', 1)).toBe('2028-02-29');
    expect(sumarMeses('2026-12-15', 1)).toBe('2027-01-15');
  });
  it('día de la semana (0 = domingo)', () => {
    expect(diaDeSemana('2026-11-22')).toBe(0);
    expect(diaDeSemana('2026-11-23')).toBe(1);
  });
});

describe('último día reservable (hoy + 5 días hábiles)', () => {
  it('miércoles → miércoles siguiente', () => {
    expect(ultimoDiaReservable('2026-11-18')).toBe('2026-11-25');
  });
  it('lunes → lunes siguiente', () => {
    expect(ultimoDiaReservable('2026-11-23')).toBe('2026-11-30');
  });
  it('sábado y domingo → viernes de la semana que entra', () => {
    expect(ultimoDiaReservable('2026-11-21')).toBe('2026-11-27');
    expect(ultimoDiaReservable('2026-11-22')).toBe('2026-11-27');
  });
  it('viernes → viernes siguiente', () => {
    expect(ultimoDiaReservable('2026-11-20')).toBe('2026-11-27');
  });
});

describe('pedidos del día', () => {
  it('cerrado antes de abrir', () => {
    const v = ventanaDePedidos({}, utc('2026-11-21T15:00:00Z')); // 9:00
    expect(v).toMatchObject({ abierto: false, antesDeAbrir: true, horas: [] });
  });
  it('abierto: la primera hora es ahora + tiempo estimado, redondeada al cuarto', () => {
    const v = ventanaDePedidos({ tiempoEstimadoMin: 45, intervaloMin: 15 }, utc('2026-11-21T18:05:00Z')); // 12:05
    expect(v.abierto).toBe(true);
    expect(v.horas[0]).toBe('13:00');
    expect(v.horas.at(-1)).toBe('19:30');
  });
  it('deja de aceptar pedidos antes del cierre', () => {
    const v = ventanaDePedidos({ ultimoAntesDeCerrarMin: 30 }, utc('2026-11-22T01:10:00Z')); // 19:10
    expect(v.abierto).toBe(false);
    expect(v.horas).toEqual([]);
  });
});
