import Turnstile from './Turnstile';

// Campo trampa + Turnstile de un formulario (ver src/hooks/useAntibot.js). Va dentro del <form>.
// El input está fuera de pantalla y fuera del orden de tabulación: las personas ni lo ven ni lo llenan.
export default function Antibots({ bot }) {
  return (
    <>
      <div className="campo-trampa" aria-hidden="true">
        <input
          type="text"
          name="sitio_web"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
          onChange={e => bot.ponerTrampa(e.target.value)}
        />
      </div>
      <Turnstile onToken={bot.ponerToken} onFallo={bot.ponerFallo} reinicio={bot.reinicio} />
    </>
  );
}
