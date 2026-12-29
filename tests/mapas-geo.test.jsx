import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';

vi.mock('react-leaflet', () => {
  const Capa = ({ children }) => <div>{children}</div>;
  return {
    MapContainer: ({ children }) => <div data-testid="mapa">{children}</div>,
    TileLayer: Capa, CircleMarker: Capa, Popup: Capa, Polyline: Capa,
  };
});

import MapaCatalogo from '@/presentation/components/geo/MapaCatalogo';
import RutaMapa from '@/presentation/components/geo/RutaMapa';

// las capas de Leaflet llegan a z-index 1000: sin aislar taparian la cabecera, los modales y el asistente
it.each([
  ['el catálogo', <MapaCatalogo cuartos={[{ cuarto_id: 1, propiedad_id: 1, nombre: 'Uno', precio: 400, latitud: -12, longitud: -77 }]} />],
  ['el recorrido', <RutaMapa geometria={{ coordinates: [[-77, -12], [-77.01, -12.01]] }} />],
])('el mapa de %s no se sale de su sitio', (_, mapa) => {
  const { getByTestId } = render(<MemoryRouter>{mapa}</MemoryRouter>);
  expect(getByTestId('mapa').closest('.isolate')).not.toBeNull();
});
