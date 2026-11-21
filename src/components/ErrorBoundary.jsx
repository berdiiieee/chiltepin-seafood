import { Component } from 'react';
import { SUCURSALES } from '../config/negocio';
import { useT } from '../context/Preferencias';

// Red de seguridad: si algo falla al dibujar una página (p. ej. un dato raro del panel), en lugar de dejar
// la pantalla en blanco se muestra un aviso con los teléfonos de las sucursales y la opción de recargar.
// En App.jsx envuelve las rutas (el resto del sitio sigue funcionando y cambiar de página lo reinicia);
// en main.jsx envuelve todo el sitio por si falla la barra o el pie.
function PantallaError() {
  const { t } = useT();
  return (
    <main className="container">
      <section className="notfound pantalla-error" role="alert">
        <h1>{t('errorPagina.titulo')}</h1>
        <p>{t('errorPagina.texto')}</p>
        <p className="pantalla-error-tels">
          {SUCURSALES.map(s => (
            <span key={s.id}>{s.nombreCorto} <a href={s.telefonoLink}>{s.telefono}</a></span>
          ))}
        </p>
        <div className="notfound-actions">
          <button type="button" className="link-flecha" onClick={() => window.location.reload()}>
            {t('errorPagina.recargar')} <span aria-hidden="true">→</span>
          </button>
          <a href="/" className="link-flecha">{t('noEncontrada.irInicio')} <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </main>
  );
}

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Sin servicio de monitoreo todavía: al menos queda en la consola con el componente que falló
    console.error('[sitio] Falló al dibujar la página:', error, info?.componentStack);
  }

  render() {
    return this.state.error ? <PantallaError /> : this.props.children;
  }
}
