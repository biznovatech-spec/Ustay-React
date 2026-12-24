import { afterEach, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// cada importacion nueva del hero equivale a recargar la pagina
const cargarEn = async (ruta) => {
  window.history.replaceState(null, '', ruta);
  vi.resetModules();
  const { default: Hero } = await import('@/presentation/components/Hero');
  return () => {
    const { container, unmount } = render(<Hero />, { wrapper: MemoryRouter });
    return { fase: container.querySelector('.home-hero').dataset.intro, unmount };
  };
};

afterEach(() => window.history.replaceState(null, '', '/'));

it('la entrada sale al cargar la portada y no al volver a ella', async () => {
  const montar = await cargarEn('/home');
  const primera = montar();
  expect(primera.fase).toBe('scene');
  primera.unmount();
  expect(montar().fase).toBe('ready');
});

it('recargar la portada repite la entrada', async () => {
  (await cargarEn('/home'))().unmount();
  expect((await cargarEn('/home'))().fase).toBe('scene');
});

it('si se entra por otra pagina, la portada aparece lista', async () => {
  expect((await cargarEn('/room'))().fase).toBe('ready');
});
