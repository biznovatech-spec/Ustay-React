import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { RoomDetail } from '@/presentation/components/room/RoomDetail';
import { fetchRoomPublico, fetchRooms } from '@/infrastructure/services/room.service';
import { ApiError } from '@/infrastructure/http/api-error';

vi.mock('@/infrastructure/services/room.service');
vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: false, user: null }),
}));
vi.mock('@/presentation/contexts/FavoritesContext', () => ({
  useFavorites: () => ({ esFavorito: () => false, alternar: vi.fn() }),
}));
vi.mock('@/presentation/contexts/ChatContext', () => ({
  useChat: () => ({ escribirSobreCuarto: vi.fn() }),
}));

const pintar = () => render(
  <MemoryRouter initialEntries={['/room/uuid-7']}>
    <Routes><Route path="/room/:referencia" element={<RoomDetail />} /></Routes>
  </MemoryRouter>,
);

beforeEach(() => {
  vi.clearAllMocks();
  fetchRooms.mockResolvedValue({ cuartos: [] });
});

describe('cuando la ficha no se puede mostrar', () => {
  it('un cuarto que no existe se dice tal cual', async () => {
    fetchRoomPublico.mockRejectedValue(new ApiError('Cuarto no encontrado', 404));
    pintar();
    expect(await screen.findByText('No encontramos este cuarto.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
  });

  it('un fallo del servidor no se disfraza de cuarto borrado', async () => {
    fetchRoomPublico.mockRejectedValue(new ApiError('Error interno del servidor', 500));
    pintar();
    expect(await screen.findByText('No pudimos cargar este cuarto ahora mismo.')).toBeInTheDocument();
    expect(screen.queryByText('No encontramos este cuarto.')).not.toBeInTheDocument();
  });

  it('se puede reintentar sin recargar la pagina', async () => {
    fetchRoomPublico.mockRejectedValueOnce(new ApiError('Error interno del servidor', 500));
    fetchRoomPublico.mockResolvedValueOnce({
      cuarto: { cuarto_id: 7, uuid: 'uuid-7', nombre: 'Cuarto con balcon', precio: 400, tipo_cuarto: 'Simple' },
      servicios: [], fotos: [],
    });
    pintar();

    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Cuarto con balcon')).toBeInTheDocument();
    expect(fetchRoomPublico).toHaveBeenCalledTimes(2);
  });

  it('desde el fallo siempre se puede volver al catalogo', async () => {
    fetchRoomPublico.mockRejectedValue(new ApiError('Error interno del servidor', 500));
    pintar();
    expect(await screen.findByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/room');
  });
});
