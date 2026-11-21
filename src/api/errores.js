// Mensaje para mostrar cuando un envío falla, según el tipo de error (ver `codigo` en client.js).
// En español se muestra el detalle que manda el backend cuando es un error de datos y está escrito
// para el visitante ("Este correo ya está suscrito"); los mensajes técnicos ("property idioma should
// not exist") se cambian por el texto genérico. En inglés siempre se usa un texto propio traducido.
// `telefono`: si viene, se sugiere llamar ("Intenta de nuevo o llámanos al ...").

// Señales de un mensaje para programadores: palabras de validación en inglés, nombres internos
// (camelCase, guion bajo) o estructuras (llaves, corchetes, etiquetas).
const PALABRAS_TECNICAS = /\b(should|must|property|exist|expected|undefined|null|string|number|array|object|validation|failed|invalid|required)\b/i;
const NOMBRES_INTERNOS = /[a-z][A-Z]|[_{}[\]<>]/;
const esTecnico = m => m.length > 200 || PALABRAS_TECNICAS.test(m) || NOMBRES_INTERNOS.test(m);

function paraCliente(err) {
  const lista = err?.mensajes?.length ? err.mensajes : err?.message ? [err.message] : [];
  const limpios = lista.map(m => String(m).trim()).filter(Boolean);
  if (!limpios.length) return null;
  if (limpios.some(esTecnico)) {
    console.warn('[formulario] Mensaje técnico del backend (no se muestra al cliente):', limpios.join(' | '));
    return null;
  }
  return `${limpios.map(m => m.replace(/[.\s]+$/, '')).join('. ')}.`; // una oración por mensaje
}

export function mensajeError(err, t, idioma, { telefono } = {}) {
  const codigo = err?.codigo || 'servidor';
  const delBackend = (codigo === 'datos' || codigo === 'duplicado') && idioma !== 'en' ? paraCliente(err) : null;
  const base = delBackend || t(`formularios.errores.${codigo}`);
  const cierre = telefono ? t('formularios.intentaLlama', { telefono }) : t('formularios.intenta');
  return codigo === 'duplicado' ? base : `${base} ${cierre}`;
}
