import i18n from '@/i18n';
import { Component } from 'react';

const CLAVE = 'viveaca:recarga-version';

export default class RecuperacionAplicacion extends Component {
  state = { fallo: false };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  componentDidCatch(error) {
    const falloImportacion = /dynamically imported module|importing a module script|loading chunk|unable to preload css/i.test(error.message);
    if (!falloImportacion) return;

    try {
      const ahora = Date.now();
      const anterior = Number(sessionStorage.getItem(CLAVE));
      if (ahora - anterior < 60_000) return;
      sessionStorage.setItem(CLAVE, String(ahora));
      window.location.reload();
    } catch {
      // El botón de recarga queda disponible si el navegador bloquea el almacenamiento.
    }
  }

  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <main className="mx-auto grid min-h-screen max-w-xl content-center gap-4 px-6 text-center">
        <h1 className="text-3xl font-semibold">{i18n.t('comun.paginaFallo', 'No pudimos cargar esta página')}</h1>
        <button type="button" className="ui-button mx-auto"
          onClick={() => window.location.reload()}>
          {i18n.t('comun.recargar', 'Recargar página')}
        </button>
      </main>
    );
  }
}
