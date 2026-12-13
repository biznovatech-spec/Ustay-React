import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Paginator } from '@/presentation/components/common/Paginator';

const paginacion = (pagina, totalPaginas, porPagina = 9, total = 175) => ({
  pagina,
  porPagina,
  total,
  totalPaginas,
});

describe('Paginator', () => {
  it('con una sola pagina no se dibuja', () => {
    const { container } = render(
      <Paginator paginacion={paginacion(1, 1, 9, 5)} onPageChange={() => {}} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('sin paginacion tampoco', () => {
    const { container } = render(<Paginator paginacion={null} onPageChange={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('de veinte paginas solo muestra siete botones', () => {
    render(<Paginator paginacion={paginacion(1, 20)} onPageChange={() => {}} />);

    expect(screen.getByRole('button', { name: '1' })).toBeDefined();
    expect(screen.getByRole('button', { name: '20' })).toBeDefined();
    expect(screen.queryByRole('button', { name: '12' })).toBeNull();
    expect(screen.getAllByText('...')).toHaveLength(1);
  });

  it('marca la pagina actual', () => {
    render(<Paginator paginacion={paginacion(3, 20)} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: '3' }).getAttribute('aria-current')).toBe('page');
  });

  it('dice cuantos resultados se estan viendo', () => {
    render(<Paginator paginacion={paginacion(2, 20)} onPageChange={() => {}} />);
    expect(screen.getByText('10 - 18 de 175')).toBeDefined();
  });

  it('avisa de la pagina elegida', async () => {
    const alCambiar = vi.fn();
    render(<Paginator paginacion={paginacion(1, 20)} onPageChange={alCambiar} />);

    await userEvent.click(screen.getByRole('button', { name: '20' }));
    expect(alCambiar).toHaveBeenCalledWith(20);
  });

  it('no repite el aviso si se pulsa la pagina actual', async () => {
    const alCambiar = vi.fn();
    render(<Paginator paginacion={paginacion(2, 20)} onPageChange={alCambiar} />);

    await userEvent.click(screen.getByRole('button', { name: '2' }));
    expect(alCambiar).not.toHaveBeenCalled();
  });

  it('las flechas se apagan en los extremos', async () => {
    const alCambiar = vi.fn();
    const { rerender } = render(
      <Paginator paginacion={paginacion(1, 20)} onPageChange={alCambiar} />
    );
    expect(screen.getByLabelText('Página anterior').disabled).toBe(true);

    rerender(<Paginator paginacion={paginacion(20, 20)} onPageChange={alCambiar} />);
    expect(screen.getByLabelText('Página siguiente').disabled).toBe(true);
  });

  it('la flecha de siguiente pide la pagina de al lado', async () => {
    const alCambiar = vi.fn();
    render(<Paginator paginacion={paginacion(5, 20)} onPageChange={alCambiar} />);

    await userEvent.click(screen.getByLabelText('Página siguiente'));
    expect(alCambiar).toHaveBeenCalledWith(6);
  });
});
