import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import CompareRoom from '@/presentation/components/room/CompareRoom';

const navegar = vi.fn();
vi.mock('react-router-dom', async (original) => ({
  ...(await original()),
  useNavigate: () => navegar,
}));

const sesion = { isAuthenticated: true };
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

// el mapa necesita medidas reales del navegador y aqui no aporta nada
vi.mock('@/presentation/partner/components/MapSelector', () => ({
  default: () => <div data-testid="mapa" />,
}));

const cuarto = (extra) => ({
  cuarto_id: 1,
  nombre: 'Cuarto en Alameda con pensión',
  descripcion: 'Cuarto acogedor y amueblado.',
  direccion_propiedad: 'Lurigancho, Ñaña, San Francisco, 14 - 13',
  tipo_cuarto: 'Cuarto',
  dimensiones: '2 m x 3 m',
  n_piso: '1er piso',
  n_cuarto: '102',
  precio: '230.00',
  periodo: 'Mensual',
  informacion_adicional: 'Cerca de la UPeU,Zona tranquila',
  servicios: [{ servicio_id: 1, servicio: 'wifi', descripcion: 'Si' }],
  fotos: ['https://cloudinary.test/uno.jpg'],
  latitud: '-11.98',
  longitud: '-76.84',
  ...extra,
});

const pintar = (rooms) => render(<CompareRoom rooms={rooms} />, { wrapper: MemoryRouter });

describe('CompareRoom', () => {
  it('cada cuarto ocupa su columna en todas las filas', () => {
    pintar([cuarto(), cuarto({ cuarto_id: 2, nombre: 'Habitación Estudio', n_cuarto: '201' })]);

    expect(screen.getByText('Cuarto en Alameda con pensión')).toBeInTheDocument();
    expect(screen.getByText('Habitación Estudio')).toBeInTheDocument();
    expect(screen.getByText('102')).toBeInTheDocument();
    expect(screen.getByText('201')).toBeInTheDocument();
  });

  it('lleva las filas de la ficha, no solo precio y servicios', () => {
    pintar([cuarto()]);

    ['Imágenes', 'Título', 'Descripción', 'Ubicación', 'Tipo', 'Dimensiones', 'Piso', 'Cuarto', 'Información adicional', 'Servicios', 'Mapa'].forEach(
      (fila) => expect(screen.getByRole('rowheader', { name: fila })).toBeInTheDocument()
    );
  });

  it('el precio va con su periodo', () => {
    pintar([cuarto()]);

    expect(screen.getByText('S/ 230.00')).toBeInTheDocument();
    expect(screen.getByText('/Mensual')).toBeInTheDocument();
  });

  it('la informacion adicional separada por comas se parte en lineas', () => {
    pintar([cuarto()]);

    expect(screen.getByText('Cerca de la UPeU')).toBeInTheDocument();
    expect(screen.getByText('Zona tranquila')).toBeInTheDocument();
  });

  it('un dato que falta se marca, no deja la celda vacia', () => {
    pintar([cuarto({ dimensiones: null })]);

    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('sin servicios lo dice en vez de dejar un hueco', () => {
    pintar([cuarto({ servicios: [] })]);

    expect(screen.getByText('Sin servicios registrados')).toBeInTheDocument();
  });

  it('sin coordenadas avisa en vez de dibujar un mapa vacio', () => {
    pintar([cuarto({ latitud: null, longitud: null })]);

    expect(screen.getByText('No se especificó ubicación')).toBeInTheDocument();
    expect(screen.queryByTestId('mapa')).not.toBeInTheDocument();
  });

  it('pulsar la foto abre ese cuarto', async () => {
    pintar([cuarto()]);

    await userEvent.click(screen.getByRole('button'));

    expect(navegar).toHaveBeenCalledWith('/room/1');
  });

  it('sin cuartos elegidos lo dice', () => {
    pintar([]);

    expect(screen.getByText('No hay cuartos seleccionados para comparar.')).toBeInTheDocument();
  });

  it('sin sesion pide iniciar sesion', () => {
    sesion.isAuthenticated = false;
    pintar([cuarto()]);

    expect(screen.getByText('Inicia sesión para comparar cuartos.')).toBeInTheDocument();
    sesion.isAuthenticated = true;
  });
});
