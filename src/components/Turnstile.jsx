// Cloudflare Turnstile: comprueba que quien pide es una persona (gratis y casi siempre invisible).
// Solo se carga si hay VITE_TURNSTILE_SITE_KEY. El token se manda al backend, que lo valida con su llave secreta.
import { useEffect, useRef } from 'react';
import { TURNSTILE_SITE_KEY } from '../config/api';
import { useT } from '../context/Preferencias';

let carga = null;
function cargar() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!carga) {
    carga = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = () => resolve(window.turnstile);
      s.onerror = () => { carga = null; reject(new Error('Turnstile no cargó')); };
      document.head.appendChild(s);
    });
  }
  return carga;
}

// Si en este tiempo no llega token (bloqueador, sin red, widget trabado), se avisa con `onFallo`.
const ESPERA_MAX_MS = 10000;

// `reinicio` es un contador: al subir, el widget se reinicia y pide un token nuevo (cada token sirve una vez).
// `onFallo` (opcional): Turnstile no entregó token; el formulario deja de esperarlo y el backend decide.
export default function Turnstile({ onToken, onFallo, reinicio = 0 }) {
  const { idioma, tema } = useT();
  const caja = useRef(null);
  const widget = useRef(null);
  const cb = useRef(onToken);
  cb.current = onToken;
  const falloCb = useRef(onFallo);
  falloCb.current = onFallo;
  const temporizador = useRef(null);

  const vigilar = () => {
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => falloCb.current?.(), ESPERA_MAX_MS);
  };

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return undefined;
    let id = null;
    let vivo = true;
    cargar().then(ts => {
      if (!vivo || !caja.current) return;
      id = ts.render(caja.current, {
        sitekey: TURNSTILE_SITE_KEY,
        language: idioma,
        theme: tema === 'claro' ? 'light' : 'dark',
        appearance: 'interaction-only',
        callback: tok => { clearTimeout(temporizador.current); cb.current(tok); },
        'expired-callback': () => { cb.current(''); vigilar(); },
        'error-callback': () => { clearTimeout(temporizador.current); cb.current(''); falloCb.current?.(); },
      });
      widget.current = id;
    }).catch(() => { clearTimeout(temporizador.current); falloCb.current?.(); });
    vigilar();
    return () => {
      vivo = false;
      clearTimeout(temporizador.current);
      if (id != null) window.turnstile?.remove(id);
      widget.current = null;
      cb.current('');
    };
  }, [idioma, tema]);

  useEffect(() => {
    if (!reinicio || widget.current == null) return;
    cb.current('');
    window.turnstile?.reset(widget.current);
    vigilar();
  }, [reinicio]);

  if (!TURNSTILE_SITE_KEY) return null;
  return <div ref={caja} className="turnstile" />;
}
