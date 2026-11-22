import Turnstile from './Turnstile';

// Campo trampa + Turnstile de un formulario (ver src/hooks/useAntibot.js). Va dentro del <form>.
// El input está fuera de pantalla y fuera del orden de tabulación: las personas ni lo ven ni lo llenan.
// Tampoco debe llenarlo el autocompletado: si lo hiciera, el formulario fingiría éxito y el envío real se perdería.
// Por eso el nombre no significa nada para el navegador (nada de "web", "url", "email"…) y lleva las marcas que
// respetan los gestores de contraseñas (1Password, LastPass, Bitwarden, Dashlane).
export default function Antibots({ bot }) {
  return (
    <>
      <div className="campo-trampa" aria-hidden="true">
        <input
          type="text"
          name="ch_campo_c7"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore=""
          data-lpignore="true"
          data-bwignore="true"
          data-form-type="other"
          defaultValue=""
          onChange={e => bot.ponerTrampa(e.target.value)}
        />
      </div>
      <Turnstile onToken={bot.ponerToken} onFallo={bot.ponerFallo} reinicio={bot.reinicio} />
    </>
  );
}
