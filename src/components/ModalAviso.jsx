import { useEffect, useRef } from 'react';
import { useT } from '../context/Preferencias';

// Aviso corto (p. ej. "Bolsa de trabajo"). Como los otros paneles: se cierra con Esc o tocando fuera,
// el foco se queda dentro mientras está abierto y regresa a donde estaba al cerrarlo.
export default function ModalAviso({ mensaje, onCerrar }) {
  const { t } = useT();
  const boton = useRef(null);

  useEffect(() => {
    const antes = document.activeElement;
    boton.current?.focus();
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); onCerrar(); }
      else if (e.key === 'Tab') { e.preventDefault(); boton.current?.focus(); } // el único control es "Aceptar"
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (antes instanceof HTMLElement && antes.isConnected) antes.focus();
    };
  }, [onCerrar]);

  return (
    <div className="modal-overlay active" onClick={onCerrar}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-describedby="modal-aviso-texto" onClick={e => e.stopPropagation()}>
        <p id="modal-aviso-texto">{mensaje}</p>
        <button ref={boton} type="button" className="btn-submit-event" onClick={onCerrar} style={{ marginTop: 20 }}>{t('comun.aceptar')}</button>
      </div>
    </div>
  );
}
