import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RoomList from '@/presentation/components/room/RoomList';
import * as roomService from '@/infrastructure/services/room.service';

vi.mock('react-router-dom', async (original) => ({
  ...(await original()),
  useNavigate: () => vi.fn(),
}));

vi.mock('@/presentation/contexts/FavoritesContext', () => ({
  useFavorites: () => ({ esFavorito: () => false, alternar: vi.fn() }),
}));

// quien mira el catalogo; la sede de su perfil se pide aparte
const sesion = vi.hoisted(() => ({ user: null }));
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

const cuartos = [1, 2].map((id) => ({
  cuarto_id: id,
  nombre: `Cuarto ${id}`,
  tipo_cuarto: 'Compartido',
  direccion_propiedad: 'Av. La Marina 123',
  precio: '300.00',
  periodo: 'Mensual',
  valoracion: 4,
  fotos: [],
  servicios: [],
  partner: { nombre: 'Lucia', apellido: 'Ramos' },
}));

const pintar = () => render(<RoomList />, { wrapper: MemoryRouter });

describe('RoomList', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(roomService, 'fetchRooms').mockResolvedValue({
      cuartos,
      paginacion: { pagina: 1, porPagina: 9, total: 2, paginas: 1 },
    });
    vi.spyOn(roomService, 'fetchFiltrosCuarto').mockResolvedValue({
      tipos: ['Compartido', 'Suite'],
      periodos: ['Mensual'],
      zonas: ['Ñaña'],
      precios: { minimo: 150, maximo: 550 },
    });
  });

  it('aplica los filtros de portada y los muestra seleccionados', async () => {
    render(<MemoryRouter initialEntries={['/room?zona=Ñaña&tipo=Suite']}><RoomList /></MemoryRouter>);
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    expect(await screen.findByRole('button', { name: 'Ñaña' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Suite' })).toHaveAttribute('aria-pressed', 'true');
    expect(roomService.fetchRooms).toHaveBeenCalledWith(expect.objectContaining({
      zonas: ['Ñaña'], tipo: 'Suite',
    }));
  });

  it('filtra por periodo y permite volver al catálogo completo', async () => {
    pintar();
    await screen.findByText('Cuarto 1');
    await userEvent.click(screen.getByRole('combobox', { name: /Periodo/ }));
    await userEvent.click(screen.getByRole('option', { name: 'Mensual' }));
    expect(roomService.fetchRooms).toHaveBeenLastCalledWith(expect.objectContaining({ periodo: 'Mensual' }));
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(roomService.fetchRooms).toHaveBeenLastCalledWith(expect.objectContaining({ periodo: '' }));
  });

  it('arranca en cuadricula', async () => {
    pintar();
    await screen.findByText('Cuarto 1');

    expect(screen.getByLabelText('Ver en cuadricula')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Ver en lista')).toHaveAttribute('aria-pressed', 'false');
  });

  it('el boton de lista cambia la vista sin volver a pedir los cuartos', async () => {
    pintar();
    await screen.findByText('Cuarto 1');
    const pedidos = roomService.fetchRooms.mock.calls.length;

    await userEvent.click(screen.getByLabelText('Ver en lista'));

    expect(screen.getByLabelText('Ver en lista')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Cuarto 1')).toBeInTheDocument();
    // en fila cada cuarto muestra tambien su direccion
    expect(screen.getAllByText('Av. La Marina 123')).toHaveLength(2);
    expect(roomService.fetchRooms.mock.calls).toHaveLength(pedidos);
  });

  it('los filtros salen de la base, no de una lista escrita a mano', async () => {
    pintar();

    expect(await screen.findByRole('button', { name: 'Suite' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    expect(screen.getByRole('button', { name: 'Ñaña' })).toBeInTheDocument();
  });

  it('combina servicios y los quita desde el panel de filtros', async () => {
    pintar();
    await screen.findByText('Cuarto 1');
    await userEvent.click(screen.getByRole('button', { name: 'WiFi' }));
    await userEvent.click(screen.getByRole('button', { name: 'Agua' }));
    expect(roomService.fetchRooms).toHaveBeenLastCalledWith(
      expect.objectContaining({ servicios: ['wifi', 'agua'], pagina: 1 })
    );
    expect(screen.getByRole('button', { name: 'WiFi' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(roomService.fetchRooms).toHaveBeenLastCalledWith(expect.objectContaining({ servicios: [] }));
  });

  it('filtrar por tipo se lo pide al servidor', async () => {
    pintar();
    await screen.findByText('Cuarto 1');

    await userEvent.click(screen.getByRole('button', { name: 'Suite' }));

    expect(roomService.fetchRooms).toHaveBeenLastCalledWith(
      expect.objectContaining({ tipo: 'Suite', pagina: 1 })
    );
  });

  it('filtrar por valoracion manda la nota elegida', async () => {
    pintar();
    await screen.findByText('Cuarto 1');

    await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
    await userEvent.click(screen.getByRole('button', { name: /\(4\)/ }));

    expect(roomService.fetchRooms).toHaveBeenLastCalledWith(
      expect.objectContaining({ valoraciones: [4] })
    );
  });
});
