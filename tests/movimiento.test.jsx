import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import BotonFavorito from '@/presentation/components/common/BotonFavorito';
import { Button } from '@/presentation/components/common/Button';
import Cuenta from '@/presentation/components/common/Cuenta';
import { useHecho } from '@/presentation/hooks/useHecho';
import * as movimiento from '@/shared/movimiento';

vi.mock('@/shared/movimiento', () => ({ prefiereQuieto: vi.fn(() => false) }));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('el corazón', () => {
  function Prueba({ inicial = false }) {
    const [guardado, guardar] = useState(inicial);
    return <BotonFavorito guardado={guardado} etiqueta="Guardar" onAlternar={() => guardar(!guardado)} />;
  }
  const late = () => screen.getByRole('button').querySelector('svg').hasAttribute('data-salto');

  it('late al guardarlo, no al quitarlo', () => {
    render(<Prueba />);
    expect(late()).toBe(false);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(late()).toBe(true);
    fireEvent.click(screen.getByRole('button'));
    expect(late()).toBe(false);
  });

  it('no late al cargar la página con el cuarto ya guardado', () => {
    render(<Prueba inicial />);
    expect(late()).toBe(false);
  });
});

it('el botón dice que salió bien y vuelve solo a su texto', () => {
  function Prueba() {
    const [hecho, celebrar] = useHecho(1000);
    return <Button onClick={() => celebrar()} hecho={hecho && 'Guardado'}>Guardar</Button>;
  }
  render(<Prueba />);
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(screen.getByRole('button', { name: 'Guardado' })).toBeEnabled();
  act(() => vi.advanceTimersByTime(1100));
  expect(screen.getByRole('button', { name: 'Guardar' })).toBeInTheDocument();
});

describe('las cifras', () => {
  it('suben hasta su valor y el lector de pantalla oye solo el definitivo', () => {
    const { container } = render(<Cuenta valor={1200} />);
    const visible = () => container.querySelector('[aria-hidden]').textContent;
    expect(visible()).toBe('0');
    expect(container.querySelector('.sr-only')).toHaveTextContent('1,200');
    act(() => vi.advanceTimersByTime(200));
    expect(Number(visible().replace(',', ''))).toBeGreaterThan(0);
    act(() => vi.advanceTimersByTime(800));
    expect(visible()).toBe('1,200');
  });

  it('salen ya en su valor si la persona pidió menos movimiento', () => {
    movimiento.prefiereQuieto.mockReturnValueOnce(true);
    const { container } = render(<Cuenta valor={35} />);
    expect(container.textContent).toBe('35');
  });
});
