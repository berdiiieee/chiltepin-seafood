import { useEffect, useState } from 'react';
import { CONSULTA_MOVIL, CONSULTA_TABLET, coincide } from '../utils/cortes';

// true mientras la consulta de medios se cumple; se actualiza al girar la pantalla o cambiar el tamaño de la ventana
export function useConsulta(consulta) {
  const [cumple, setCumple] = useState(() => coincide(consulta));
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const cambia = () => setCumple(mq.matches);
    cambia();
    mq.addEventListener('change', cambia);
    return () => mq.removeEventListener('change', cambia);
  }, [consulta]);
  return cumple;
}

// Celular (≤700 px), el mismo corte que el CSS móvil
export const useEsMovil = () => useConsulta(CONSULTA_MOVIL);

// Tablet o ventana angosta (701–1100 px)
export const useEsTablet = () => useConsulta(CONSULTA_TABLET);
