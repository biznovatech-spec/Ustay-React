import '@testing-library/jest-dom/vitest';
import i18n, { IDIOMAS, cambiarIdioma, idiomaListo } from '@/i18n';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// las pruebas se escribieron en espanol: el idioma se fija antes de montar nada
// con los tres cargados, cambiar de idioma es inmediato
await idiomaListo;
await i18n.loadLanguages(IDIOMAS.map(({ codigo }) => codigo));
await cambiarIdioma('es');

// el segundo por defecto de findBy se queda corto con 51 archivos montandose a la vez
configure({ asyncUtilTimeout: 5000 });

// las cifras que suben salen ya en su valor; movimiento.test.jsx prueba la subida
vi.mock('@/shared/movimiento', () => ({ prefiereQuieto: () => true }));

// cada prueba arranca con el DOM, el almacenamiento y los espias limpios
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

beforeEach(() => {
  localStorage.clear();
});

// jsdom no trae matchMedia y Swiper lo necesita al montarse
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

// tampoco trae ResizeObserver, que usan el carrusel y el mapa
if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// jsdom no mueve la pagina: el hilo del chat llama a esto al llegar un mensaje
Element.prototype.scrollIntoView = vi.fn();
