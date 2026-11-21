import { HORARIO, RESERVACIONES } from '../config/negocio';

// Durango usa el horario del centro sin cambio de horario de verano.
const ZONA_DURANGO = 'America/Monterrey';

/** Minutos desde la medianoche para una hora "HH:MM". */
export function aMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

function deMinutos(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** "19:30" -> "7:30 p. m." (en inglés: "7:30 PM") */
export function formatoHora(hora, idioma = 'es') {
  const [h, m] = hora.split(':').map(Number);
  const sufijo = idioma === 'en' ? (h >= 12 ? 'PM' : 'AM') : (h >= 12 ? 'p. m.' : 'a. m.');
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${sufijo}`;
}

/** Fecha (YYYY-MM-DD) y minutos actuales en Durango, sin importar la zona del visitante. */
export function ahoraEnDurango(fecha = new Date()) {
  const partes = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_DURANGO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(fecha);
  const valor = (tipo) => partes.find(p => p.type === tipo)?.value ?? '00';
  return {
    fecha: `${valor('year')}-${valor('month')}-${valor('day')}`,
    minutos: Number(valor('hour')) * 60 + Number(valor('minute')),
  };
}

/** Abierto/cerrado ahora en Durango. Devuelve claves de texto (estado.*) para traducir en el componente. */
export function estadoHorario(fecha = new Date()) {
  const { minutos } = ahoraEnDurango(fecha);
  const abre = aMinutos(HORARIO.abre);
  const cierra = aMinutos(HORARIO.cierra);
  if (minutos >= abre && minutos < cierra) {
    return { abierto: true, titulo: 'estado.abierto', detalle: 'estado.cerramosA', hora: HORARIO.cierra };
  }
  return { abierto: false, titulo: 'estado.cerrado', detalle: minutos < abre ? 'estado.abrimosHoy' : 'estado.abrimosManana', hora: HORARIO.abre };
}

/** "Lunes a domingo, de 11:30 a. m. a 7:30 p. m." en el idioma pedido */
export function textoHorario(t, idioma) {
  return t('comun.horarioTexto', { abre: formatoHora(HORARIO.abre, idioma), cierra: formatoHora(HORARIO.cierra, idioma) });
}

/** Horas en las que se puede reservar: desde que abre hasta una hora antes de cerrar. */
export function horasDeReservacion() {
  const inicio = aMinutos(HORARIO.abre);
  const fin = aMinutos(HORARIO.cierra) - RESERVACIONES.ultimaAntesDeCerrarMin;
  const horas = [];
  for (let m = inicio; m <= fin; m += RESERVACIONES.intervaloMin) horas.push(deMinutos(m));
  return horas;
}

/** "2026-11-21" + 60 días -> "2027-01-20". Se calcula en UTC para que el horario de verano no mueva el día. */
export function sumarDias(fechaIso, dias) {
  const [y, m, d] = fechaIso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** Día de la semana (0 = domingo) de una fecha YYYY-MM-DD, sin depender de la zona del visitante. */
export function diaDeSemana(fechaIso) {
  const [y, m, d] = fechaIso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/**
 * Último día que se puede reservar: hoy + N días hábiles (los de RESERVACIONES.dias; sábados y domingos no
 * cuentan). Con 5: un miércoles → el miércoles siguiente; un sábado o domingo → el viernes de la semana que entra.
 */
export function ultimoDiaReservable(hoyIso, habiles = RESERVACIONES.maxDiasHabilesAdelante) {
  let fecha = hoyIso;
  for (let n = 0; n < habiles;) {
    fecha = sumarDias(fecha, 1);
    if (RESERVACIONES.dias.includes(diaDeSemana(fecha))) n++;
  }
  return fecha;
}

/** "2026-11-21" + 18 meses -> "2028-05-21"; si el mes no tiene ese día, el último del mes (31 ene + 1 = 28/29 feb). */
export function sumarMeses(fechaIso, meses) {
  const [y, m, d] = fechaIso.split('-').map(Number);
  const ultimoDia = new Date(Date.UTC(y, m - 1 + meses + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + meses, Math.min(d, ultimoDia))).toISOString().slice(0, 10);
}

/** "2026-11-18" -> "miércoles 18 de noviembre" (en inglés: "Wednesday, November 18") */
export function formatoFechaLarga(fechaIso, idioma = 'es') {
  const [y, m, d] = fechaIso.split('-').map(Number);
  return new Intl.DateTimeFormat(idioma === 'en' ? 'en-US' : 'es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(
    new Date(y, m - 1, d),
  );
}

// Día de la semana de hoy en Durango (Dom = 0 … Sáb = 6); lo usan las promociones del día
export function indiceHoy(fecha = new Date()) {
  return new Date(`${ahoraEnDurango(fecha).fecha}T12:00:00`).getDay();
}

/**
 * Pedidos a domicilio: solo para HOY. ¿Se puede pedir ahora y para qué horas?
 * - `ultimoAntesDeCerrarMin`: último pedido X minutos antes de cerrar (lo manda el backend en su config).
 * - `tiempoEstimadoMin`: lo más pronto que se puede programar es ahora + este tiempo.
 * Devuelve { abierto, antesDeAbrir, horas: ['13:15', …] } en hora de Durango. El backend lo vuelve a validar.
 */
export function ventanaDePedidos({ ultimoAntesDeCerrarMin = 30, tiempoEstimadoMin = 45, intervaloMin = 15 } = {}, fecha = new Date()) {
  const { minutos } = ahoraEnDurango(fecha);
  const abre = aMinutos(HORARIO.abre);
  const ultimo = aMinutos(HORARIO.cierra) - ultimoAntesDeCerrarMin;
  const abierto = minutos >= abre && minutos <= ultimo;
  const horas = [];
  if (abierto) {
    const desde = Math.ceil((minutos + tiempoEstimadoMin) / intervaloMin) * intervaloMin;
    for (let m = desde; m <= aMinutos(HORARIO.cierra); m += intervaloMin) horas.push(deMinutos(m));
  }
  return { abierto, antesDeAbrir: minutos < abre, horas };
}
