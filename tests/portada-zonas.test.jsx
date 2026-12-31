import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// cada prueba fija su propia respuesta: sin beforeEach, porque limpiar el doble entre pruebas
// hace que vitest de por no atendido el fallo que el componente si atrapa
const filtros = vi.fn();
vi.mock('@/infrastructure/services/room.service', () => ({ fetchFiltrosCuarto: () => filtros() }));

const { Zones } = await import('@/presentation/sections/HomeSection');

const copy = { map: 'Mapa orientativo de zonas', near: ['Menos distancia.', 'Mas tiempo para ti.'], explore: 'Explorar zonas' };
const t = (clave, datos) => (clave === 'portada.zones' ? 'Encuentra habitaciones en ' + datos.zonas + '.' : clave);

const pintar = () => render(<Zones copy={copy} t={t} />, { wrapper: MemoryRouter });

describe('el mapa de zonas de la portada', () => {
  it('marca las tres zonas con mas cuartos, ordenadas de mayor a menor', async () => {
    filtros.mockResolvedValue({ conteoZonas: [
      { zona: 'Lince', cuartos: 9 }, { zona: 'Nana', cuartos: 13 },
      { zona: 'Cercado de Lima', cuartos: 22 }, { zona: 'Ate', cuartos: 12 },
    ] });
    pintar();

    await waitFor(() => expect(screen.getByText('Cercado de Lima')).toBeInTheDocument());
    expect(screen.getByText('Nana')).toBeInTheDocument();
    expect(screen.getByText('Ate')).toBeInTheDocument();
    expect(screen.queryByText('Lince')).not.toBeInTheDocument();
  });

  it('el texto nombra las mismas zonas que el mapa', async () => {
    filtros.mockResolvedValue({ conteoZonas: [{ zona: 'Nana', cuartos: 13 }, { zona: 'Ate', cuartos: 12 }] });
    pintar();

    await waitFor(() => expect(screen.getByText('Encuentra habitaciones en Nana, Ate.')).toBeInTheDocument());
  });

  it('cada zona lleva al buscador ya filtrado', async () => {
    filtros.mockResolvedValue({ conteoZonas: [{ zona: 'Nana', cuartos: 13 }] });
    pintar();

    await waitFor(() => expect(screen.getByText('Nana')).toHaveAttribute('href', '/room?zona=Nana'));
  });

  it('sin zonas publicadas no se dibuja el bloque', async () => {
    filtros.mockResolvedValue({ conteoZonas: [] });
    const { container } = pintar();

    await waitFor(() => expect(container.querySelector('#zonas')).toBeNull());
  });

  it('si la base no responde tampoco se inventan zonas', async () => {
    filtros.mockImplementation(() => Promise.reject(new Error('sin red')));
    let vista;
    await act(async () => { vista = pintar(); });

    expect(vista.container.querySelector('#zonas')).toBeNull();
    expect(filtros).toHaveBeenCalled();
  });
});
