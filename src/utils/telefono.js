// Teléfonos de los formularios: se aceptan espacios, guiones o paréntesis al escribir,
// pero se valida y se manda solo con dígitos (10, como en reservaciones).
export const soloDigitos = (valor = '') => String(valor).replace(/\D/g, '');
export const telefonoValido = (digitos) => /^\d{10}$/.test(digitos);
