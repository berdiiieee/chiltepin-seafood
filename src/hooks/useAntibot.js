import { useCallback, useMemo, useRef, useState } from 'react';

// Defensas contra bots de los formularios públicos (reservas, contacto, eventos y boletín):
//  - Campo trampa: un input oculto que solo llenan los bots. Si viene lleno, el formulario finge éxito y no
//    envía nada. Nunca va en el cuerpo del POST (el backend rechaza campos desconocidos).
//  - Cloudflare Turnstile: solo existe con VITE_TURNSTILE_SITE_KEY. El token viaja en la cabecera
//    CF-Turnstile-Token y solo si hay token; cada token sirve una vez, así que se pide otro tras cada intento.
// Uso: const bot = useAntibot(); <Antibots bot={bot} /> dentro del <form>; en el envío:
//   if (bot.esBot()) → mostrar el éxito sin llamar a post;  post(ruta, cuerpo, bot.cabeceras());  finally { bot.reiniciar(); }
export function useAntibot() {
  const trampa = useRef('');
  const token = useRef('');
  const [reinicio, setReinicio] = useState(0);

  const ponerTrampa = useCallback(valor => { trampa.current = valor; }, []);
  const ponerToken = useCallback(valor => { token.current = valor || ''; }, []);
  const esBot = useCallback(() => trampa.current.trim() !== '', []);
  const cabeceras = useCallback(() => (token.current ? { 'CF-Turnstile-Token': token.current } : undefined), []);
  const reiniciar = useCallback(() => { token.current = ''; setReinicio(n => n + 1); }, []);

  return useMemo(
    () => ({ ponerTrampa, ponerToken, esBot, cabeceras, reiniciar, reinicio }),
    [ponerTrampa, ponerToken, esBot, cabeceras, reiniciar, reinicio],
  );
}
