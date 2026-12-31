import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// cada prueba fija su propia respuesta: sin beforeEach, porque limpiar el doble entre pruebas
// hace que vitest de por no atendido el fallo que el componente si atrapa
const filtros = vi.fn();
vi.mock('@/infrastructure/services/room.service', () => ({ fetchFiltrosCuarto: () => filtros() }));

const { Zones, situarZonas } = await import('@/presentation/sections/HomeSection');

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

describe('donde se pinta cada zona en el mapa', () => {
  // Cercado esta al oeste, Ate en medio y Nana muy al este
  const lima = [
    { zona: 'Cercado de Lima', latitud: -12.055, longitud: -77.045 },
    { zona: 'Ate', latitud: -12.030, longitud: -76.920 },
    { zona: 'Nana', latitud: -11.990, longitud: -76.840 },
  ];

  it('el este queda a la derecha', () => {
    const [cercado, ate, nana] = situarZonas(lima);
    expect(cercado.izquierda).toBeLessThan(ate.izquierda);
    expect(ate.izquierda).toBeLessThan(nana.izquierda);
  });

  it('el norte queda arriba', () => {
    const [cercado, ate, nana] = situarZonas(lima);
    expect(nana.arriba).toBeLessThan(ate.arriba);
    expect(ate.arriba).toBeLessThan(cercado.arriba);
  });

  it('los extremos dejan margen para que la etiqueta no se salga', () => {
    const situadas = situarZonas(lima);
    for (const z of situadas) {
      expect(z.izquierda).toBeGreaterThanOrEqual(16);
      expect(z.izquierda).toBeLessThanOrEqual(84);
      expect(z.arriba).toBeGreaterThanOrEqual(16);
      expect(z.arriba).toBeLessThanOrEqual(84);
    }
  });

  it('una sola zona se pinta en el centro', () => {
    const [sola] = situarZonas([{ zona: 'Nana', latitud: -11.99, longitud: -76.84 }]);
    expect(sola.izquierda).toBe(50);
    expect(sola.arriba).toBe(50);
  });

  it('sin coordenadas no inventa posiciones', () => {
    expect(situarZonas([{ zona: 'Nana', cuartos: 13 }])).toBeNull();
    expect(situarZonas([...lima, { zona: 'Surco' }])).toBeNull();
  });
});
