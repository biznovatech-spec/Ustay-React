import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { RoomDetail } from '@/presentation/components/room/RoomDetail';
import * as roomService from '@/infrastructure/services/room.service';

vi.mock('react-router-dom', async (original) => ({
  ...(await original()),
  useParams: () => ({ id: '7' }),
  useNavigate: () => vi.fn(),
}));

// el mapa necesita medidas reales del navegador y aqui no aporta nada
vi.mock('@/presentation/partner/components/MapSelector', () => ({
  default: () => <div data-testid="mapa" />,
}));

const sesion = { isAuthenticated: true };
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

const favoritos = { esFavorito: () => false, alternar: vi.fn().mockResolvedValue('agregado') };
vi.mock('@/presentation/contexts/FavoritesContext', () => ({
  useFavorites: () => favoritos,
}));

const cuarto = {
  cuarto_id: 7,
  nombre: 'Cuarto en Alameda con pensión',
  tipo_cuarto: 'Cuarto',
  direccion_propiedad: 'Lurigancho, Ñaña, San Francisco, 14 - 13',
  descripcion: 'Cuarto acogedor y amueblado.',
  precio: '230.00',
  periodo: 'Mensual',
  valoracion: 4,
  disponibilidad: true,
  destacado: true,
  dimensiones: '2 m x 3 m',
  n_piso: '1er piso',
  n_cuarto: '102',
  reglas: 'No se permiten mascotas, Evitar ruidos fuertes',
  informacion_adicional: 'Cerca de la UPeU',
  latitud: null,
  longitud: null,
  partner: { nombre: 'Ana', apellido: 'Nuñez', telefono: '982809099', correo: 'ana@ustay.pe' },
};

const pintar = () => render(<RoomDetail />, { wrapper: MemoryRouter });

describe('RoomDetail', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sesion.isAuthenticated = true;
    vi.spyOn(roomService, 'fetchRoomById').mockResolvedValue({
      cuarto,
      servicios: [{ servicio_id: 1, servicio: 'wifi', descripcion: 'Si' }],
      fotos: ['https://cloudinary.test/foto.jpg'],
    });
    vi.spyOn(roomService, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    vi.spyOn(roomService, 'fetchMiResena').mockResolvedValue({ resena: { calificacion: 4 } });
  });

  it('el titulo y la miga de pan llevan el nombre del cuarto', async () => {
    pintar();

    expect(
      await screen.findByRole('heading', { name: 'Cuarto en Alameda con pensión' })
    ).toBeInTheDocument();
  });

  it('el panel dice si esta disponible y si esta destacado', async () => {
    pintar();

    expect(await screen.findByText('Disponible')).toBeInTheDocument();
    expect(screen.getByText('DESTACADO')).toBeInTheDocument();
  });

  it('las medidas del cuarto salen en su ficha', async () => {
    pintar();

    expect(await screen.findByText('2 m x 3 m')).toBeInTheDocument();
    expect(screen.getByText('1er piso')).toBeInTheDocument();
    expect(screen.getByText('102')).toBeInTheDocument();
  });

  it('las reglas llegan separadas por comas y se listan una por una', async () => {
    pintar();

    expect(await screen.findByText('No se permiten mascotas')).toBeInTheDocument();
    expect(screen.getByText('Evitar ruidos fuertes')).toBeInTheDocument();
  });

  it('puntuar guarda la resena y actualiza la valoracion del cuarto', async () => {
    const guardar = vi
      .spyOn(roomService, 'guardarResena')
      .mockResolvedValue({ valoracion: 4.5, resena: { calificacion: 5 } });

    pintar();
    await screen.findByText('Tu reseña');

    await userEvent.click(screen.getByLabelText('Puntuar con 5 estrellas'));

    expect(guardar).toHaveBeenCalledWith('7', { calificacion: 5 });
    expect(await screen.findByText('Gracias por tu reseña')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('4.5')).toBeInTheDocument());
  });

  it('sin sesion no se guarda nada y se pide iniciar sesion', async () => {
    sesion.isAuthenticated = false;
    const guardar = vi.spyOn(roomService, 'guardarResena');

    pintar();
    await screen.findByText('Tu reseña');

    await userEvent.click(screen.getByLabelText('Puntuar con 3 estrellas'));

    expect(guardar).not.toHaveBeenCalled();
    expect(await screen.findByText('Inicia sesión para dejar tu reseña')).toBeInTheDocument();
  });

  it('compartir copia el enlace de la pagina', async () => {
    const escribir = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText: escribir } });

    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /compartir/i }));

    expect(escribir).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByText('Enlace copiado')).toBeInTheDocument();
  });

  it('el boton de favoritos usa el contexto compartido', async () => {
    pintar();

    await userEvent.click(await screen.findByRole('button', { name: /añadir a favoritos/i }));

    expect(favoritos.alternar).toHaveBeenCalledWith(7);
  });

  it('sin coordenadas avisa en vez de dibujar un mapa vacio', async () => {
    pintar();

    expect(await screen.findByText('No se especificó ubicación')).toBeInTheDocument();
    expect(screen.queryByTestId('mapa')).not.toBeInTheDocument();
  });
});
