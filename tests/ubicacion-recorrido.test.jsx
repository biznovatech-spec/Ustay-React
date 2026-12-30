import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Ubicacion } from '@/presentation/components/room/room-detail/secciones';
import * as geo from '@/infrastructure/services/geo.service';

// el mapa de verdad necesita medidas del navegador: aqui solo interesa que reciba el recorrido
vi.mock('@/presentation/partner/components/MapSelector', () => ({
  default: ({ ruta }) => <div data-testid="mapa" data-ruta={ruta ? ruta.coordinates.length : 'sin ruta'} />,
}));

const casa = {
  propiedad_id: 3,
  latitud: -12.07,
  longitud: -77.08,
  sedes: [{ sede_id: 1, sigla: 'PUCP', sede: 'San Miguel', latitud: -12.06, longitud: -77.07 }],
};

const pintar = () => render(<Ubicacion latitud={casa.latitud} longitud={casa.longitud} casa={casa} />);

describe('la ubicación muestra un solo mapa', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('no dibuja un segundo mapa al calcular el recorrido', async () => {
    vi.spyOn(geo, 'rutaUniversitaria').mockResolvedValue({
      metros: 1660, segundos: 1200, geometria: { coordinates: [[-77.08, -12.07], [-77.07, -12.06]] },
    });
    pintar();
    expect(screen.getAllByTestId('mapa')).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: /calcular ruta/i }));
    await screen.findByText(/1,7 km · 20 min|1.7 km · 20 min/);

    const mapas = screen.getAllByTestId('mapa');
    expect(mapas).toHaveLength(1);
    expect(mapas[0]).toHaveAttribute('data-ruta', '2');
  });

  it('al cambiar de sede el mapa vuelve a quedarse con el cuarto', async () => {
    vi.spyOn(geo, 'rutaUniversitaria').mockResolvedValue({
      metros: 1000, segundos: 600, geometria: { coordinates: [[-77.08, -12.07], [-77.07, -12.06]] },
    });
    pintar();
    await userEvent.click(screen.getByRole('button', { name: /calcular ruta/i }));
    await waitFor(() => expect(screen.getByTestId('mapa')).toHaveAttribute('data-ruta', '2'));

    await userEvent.selectOptions(screen.getByLabelText(/modo de traslado/i), 'vehicular');
    expect(screen.getByTestId('mapa')).toHaveAttribute('data-ruta', 'sin ruta');
  });

  it('si falla el recorrido el mapa no se queda con una ruta vieja', async () => {
    vi.spyOn(geo, 'rutaUniversitaria').mockRejectedValue(new Error('503'));
    pintar();
    await userEvent.click(screen.getByRole('button', { name: /calcular ruta/i }));
    await screen.findByRole('alert');
    expect(screen.getByTestId('mapa')).toHaveAttribute('data-ruta', 'sin ruta');
  });

  it('sin sedes no aparece el control, solo el mapa', () => {
    render(<Ubicacion latitud={casa.latitud} longitud={casa.longitud} casa={{ ...casa, sedes: [] }} />);
    expect(screen.queryByRole('button', { name: /calcular ruta/i })).toBeNull();
    expect(screen.getAllByTestId('mapa')).toHaveLength(1);
  });
});
