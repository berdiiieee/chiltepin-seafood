import { useCallback, useMemo, useRef, useState } from 'react';
import { TURNSTILE_SITE_KEY } from '../config/api';

// Defensas contra bots de los formularios públicos (reservas, contacto, eventos y boletín):
//  - Campo trampa: un input oculto que solo llenan los bots. Si viene lleno, el formulario finge éxito y no
//    envía nada. Nunca va en el cuerpo del POST (el backend rechaza campos desconocidos).
//  - Cloudflare Turnstile: solo existe con VITE_TURNSTILE_SITE_KEY. El token viaja en la cabecera
//    CF-Turnstile-Token y solo si hay token; cada token sirve una vez, así que se pide otro tras cada intento.
// Uso: const bot = useAntibot(); <Antibots bot={bot} /> dentro del <form>; en el envío:
//   <button disabled={enviando || bot.esperando}>  (con llave, el botón espera a que Turnstile entregue el token
//   para que el primer envío no salga sin cabecera; si Turnstile falla o tarda, se libera y el backend decide)
//   if (bot.esBot()) → mostrar el éxito sin llamar a post;  post(ruta, cuerpo, bot.cabeceras());  finally { bot.reiniciar(); }
export function useAntibot() {
  const trampa = useRef('');
  const token = useRef('');
  const [reinicio, setReinicio] = useState(0);
  const [conToken, setConToken] = useState(false);
  const [fallo, setFallo] = useState(false);

  const ponerTrampa = useCallback(valor => { trampa.current = valor; }, []);
  const ponerToken = useCallback(valor => { token.current = valor || ''; setConToken(Boolean(valor)); if (valor) setFallo(false); }, []);
  const ponerFallo = useCallback(() => setFallo(true), []);
  const esBot = useCallback(() => trampa.current.trim() !== '', []);
  const cabeceras = useCallback(() => (token.current ? { 'CF-Turnstile-Token': token.current } : undefined), []);
  const reiniciar = useCallback(() => { token.current = ''; setConToken(false); setFallo(false); setReinicio(n => n + 1); }, []);
  const esperando = Boolean(TURNSTILE_SITE_KEY) && !conToken && !fallo;

  return useMemo(
    () => ({ ponerTrampa, ponerToken, ponerFallo, esBot, cabeceras, reiniciar, reinicio, esperando }),
    [ponerTrampa, ponerToken, ponerFallo, esBot, cabeceras, reiniciar, reinicio, esperando],
  );
}
