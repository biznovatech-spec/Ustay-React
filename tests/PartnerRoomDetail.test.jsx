import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import * as cuartos from '@/infrastructure/services/room.service';
import * as favoritos from '@/infrastructure/services/favorite.service';
import RoomDetail from '@/presentation/partner/components/room/RoomDetail';

// el boton de escribir al propietario vive en el contexto del chat
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => ({ escribirSobreCuarto: vi.fn() }) }));

vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: true, usuarioId: 4 }),
  useUsuarioId: () => 4,
}));

const CUARTO = {
  cuarto: {
    cuarto_id: 3,
    uuid: 'c1fe-007e-4012-80ea-0000001b769e',
    nombre: 'Suite con balcon',
    tipo_cuarto: 'Suite',
    precio: 400,
    periodo: 'Mensual',
    valoracion: 4,
    propiedad_id: 7,
    partner: { nombre: 'Lucia', apellido: 'Ramos', telefono: '999111222', correo: 'lucia@ustay.pe' },
  },
  servicios: [],
  fotos: [],
};

const pintar = () =>
  render(
    <MemoryRouter initialEntries={['/IMS/room/3']}>
      <Routes>
        <Route path="/IMS/room/:id" element={<RoomDetail />} />
      </Routes>
    </MemoryRouter>
  );

describe('detalle del cuarto en el panel', () => {
  beforeEach(() => vi.restoreAllMocks());

  test('mientras carga no dice que el cuarto no existe', async () => {
    vi.spyOn(cuartos, 'fetchRoomById').mockReturnValue(new Promise(() => {}));
    vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });

    pintar();

    expect(screen.queryByText(/no se pudo cargar/i)).not.toBeInTheDocument();
  });

  test('si el cuarto no se puede cargar lo dice y no deja la pantalla vacia', async () => {
    vi.spyOn(cuartos, 'fetchRoomById').mockRejectedValue(new Error('404'));
    vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });

    pintar();

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el cuarto.');
  });

  test('el cuarto, los parecidos y el favorito se piden a la vez', async () => {
    const detalle = vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue(CUARTO);
    const parecidos = vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    const favorito = vi.spyOn(favoritos, 'getFavoriteOfRoom').mockResolvedValue({ favorito_id: 12 });

    pintar();

    await waitFor(() => expect(screen.getByRole('button', { name: 'En favoritos' })).toBeInTheDocument());
    expect(detalle).toHaveBeenCalledTimes(1);
    expect(parecidos).toHaveBeenCalledTimes(1);
    expect(favorito).toHaveBeenCalledWith(4, '3');
  });

  test('con el cuarto ya guardado el boton no vuelve a mandarlo', async () => {
    vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue(CUARTO);
    vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    vi.spyOn(favoritos, 'getFavoriteOfRoom').mockResolvedValue({ favorito_id: 12 });
    const guardar = vi.spyOn(favoritos, 'addFavorite').mockResolvedValue({});

    pintar();

    const boton = await screen.findByRole('button', { name: 'En favoritos' });
    expect(boton).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(boton);
    expect(guardar).not.toHaveBeenCalled();
  });

  test('compartir copia el enlace del cuarto', async () => {
    vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue(CUARTO);
    vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    vi.spyOn(favoritos, 'getFavoriteOfRoom').mockResolvedValue({});
    const copiar = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText: copiar } });

    pintar();
    await userEvent.click(await screen.findByRole('button', { name: 'Compartir' }));

    expect(copiar).toHaveBeenCalledWith(expect.stringContaining('/room/c1fe-007e-4012-80ea-0000001b769e'));
  });

  test('los datos de contacto del partner llevan a algun sitio', async () => {
    vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue(CUARTO);
    vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    vi.spyOn(favoritos, 'getFavoriteOfRoom').mockResolvedValue({});

    pintar();

    expect(await screen.findByLabelText('Llamar al partner')).toHaveAttribute('href', 'tel:999111222');
    expect(screen.getByLabelText('Escribir por WhatsApp')).toHaveAttribute('href', expect.stringContaining('999111222'));
    expect(screen.getByLabelText('Escribir al correo del partner')).toHaveAttribute('href', 'mailto:lucia@ustay.pe');
    expect(screen.getByRole('link', { name: /Ver la propiedad en el panel/ })).toHaveAttribute('href', '/IMS/property/7');
  });

  test('un cuarto sin coordenadas no dibuja un mapa en el vacio', async () => {
    vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue(CUARTO);
    vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    vi.spyOn(favoritos, 'getFavoriteOfRoom').mockResolvedValue({});

    pintar();

    expect(await screen.findByText('No se especificó ubicación')).toBeInTheDocument();
  });
});

describe('la ficha del panel se ve como la publica', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue(CUARTO);
    vi.spyOn(cuartos, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    vi.spyOn(favoritos, 'getFavoriteOfRoom').mockResolvedValue({});
  });

  test('usa el mismo armazon que ve el usuario', async () => {
    const { container } = pintar();
    await screen.findByRole('button', { name: 'Compartir' });

    // de aqui cuelga todo detail.css: sin esta clase la ficha vuelve
    // a las cajas blancas sueltas de antes
    expect(container.querySelector('.room-page')).toBeInTheDocument();
    expect(container.querySelector('.room-gallery')).toBeInTheDocument();
    expect(container.querySelector('.room-price')).toBeInTheDocument();
    expect(container.querySelector('.room-host')).toBeInTheDocument();
  });

  test('el dueno edita desde aqui en vez de resenar', async () => {
    pintar();

    const editar = await screen.findByRole('link', { name: /Editar este cuarto/ });
    expect(editar).toHaveAttribute('href', '/IMS/room/editar-cuarto/3');
    expect(screen.queryByRole('button', { name: /guardar reseña/i })).not.toBeInTheDocument();
  });

  test('volver lleva al listado del panel, no al publico', async () => {
    pintar();

    const volver = await screen.findByRole('link', { name: /Cuartos/ });
    expect(volver).toHaveAttribute('href', '/IMS/room');
  });
});
