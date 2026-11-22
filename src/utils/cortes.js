// Cortes de diseño compartidos por el CSS y el JS (los mismos números que usan los @media de src/css).
// Si cambias uno aquí, cámbialo también en el CSS: una prueba (src/__tests__/cortes.test.js) lo revisa.
export const ANCHO_MOVIL = 700; //   ≤700 px: celular (barra inferior, pie mínimo, tira de fotos)
export const ANCHO_TABLET = 1100; // ≤1100 px: tablet y ventanas angostas (menú hamburguesa, una columna)

export const CONSULTA_MOVIL = `(max-width: ${ANCHO_MOVIL}px)`;
export const CONSULTA_TABLET = `(min-width: ${ANCHO_MOVIL + 1}px) and (max-width: ${ANCHO_TABLET}px)`;
export const CONSULTA_HAMBURGUESA = `(max-width: ${ANCHO_TABLET}px)`;

// Lectura puntual (para handlers de clic o de scroll); en render usa el hook useConsulta
export const coincide = consulta => typeof window !== 'undefined' && !!window.matchMedia?.(consulta).matches;
