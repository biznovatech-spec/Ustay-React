import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Alert from '@/presentation/components/common/Alert';
import { CAPAS } from '@/shared/capas';

describe('Alert', () => {
  it('se dibuja por delante de la cabecera y de los modales', () => {
    const { container } = render(<Alert message="Guardado" onClose={() => {}} />);
    const capa = (clase) => Number(clase.match(/z-\[?(\d+)\]?/)[1]);

    expect(container.firstChild.className).toContain(CAPAS.aviso);
    expect(capa(CAPAS.aviso)).toBeGreaterThan(capa(CAPAS.modal));
    expect(capa(CAPAS.modal)).toBeGreaterThan(capa(CAPAS.cabecera));
  });

  it('no se mete debajo de la cabecera', () => {
    const { container } = render(<Alert message="Guardado" onClose={() => {}} />);
    expect(container.firstChild.className).toContain('top-24');
  });

  it('los lectores de pantalla lo anuncian', () => {
    render(<Alert message="Guardado" onClose={() => {}} />);
    expect(screen.getByRole('status')).toHaveTextContent('Guardado');
  });

  it('el error se pinta distinto del acierto', () => {
    const { container: ok } = render(<Alert message="Listo" onClose={() => {}} />);
    const { container: mal } = render(
      <Alert message="Falló" type="error" onClose={() => {}} />
    );
    expect(ok.firstChild.className).not.toBe(mal.firstChild.className);
  });

  it('se puede cerrar a mano', async () => {
    const cerrar = vi.fn();
    render(<Alert message="Guardado" onClose={cerrar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(cerrar).toHaveBeenCalled();
  });

  it('se cierra solo pasados unos segundos', () => {
    vi.useFakeTimers();
    const cerrar = vi.fn();
    render(<Alert message="Guardado" onClose={cerrar} />);

    expect(cerrar).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(4000));
    expect(cerrar).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
