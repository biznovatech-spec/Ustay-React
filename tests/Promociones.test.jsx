import { it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ListPromotion from '@/presentation/partner/components/promotion/ListPromotion';
import * as rooms from '@/infrastructure/services/property.service';
import * as roomService from '@/infrastructure/services/room.service';
import * as points from '@/infrastructure/services/puntos.service';

vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: true, usuarioId: 1 }),
  useUsuarioId: () => 1,
}));

afterEach(() => {
  vi.restoreAllMocks();
});

const fila = { nombre: 'Suite', cuarto_id: 1, n_cuarto: 101, estado: 'Activa', promocion_id: 4 };
function cargar() {
  vi.spyOn(rooms, 'getPartnerRoomFilters').mockResolvedValue({ propiedades: ['Lima'], pisos: [1], numeros: [101] });
  vi.spyOn(roomService, 'fetchRecargas').mockResolvedValue({ recargas: [] });
  vi.spyOn(points, 'fetchUserPoints').mockResolvedValue({ puntos: 30 });
  return vi.spyOn(rooms, 'getRoomsByPartner').mockImplementation(async (_, { pagina, promocion }) => ({
    cuartos: [{ ...fila, nombre: 'Suite ' + pagina }],
    paginacion: { pagina, porPagina: 6, total: promocion ? 1 : 7, totalPaginas: promocion ? 1 : 2 },
  }));
}

it('pide una sola página por cambio y reinicia al aplicar o limpiar filtros', async () => {
  const get = cargar();
  render(<ListPromotion />);
  await screen.findByText('Suite 1');
  await userEvent.click(screen.getByRole('button', { name: '2' }));
  await screen.findByText('Suite 2');
  await userEvent.click(screen.getByRole('combobox', { name: 'Promoción' }));
  await userEvent.click(screen.getByRole('option', { name: 'Activa' }));
  await userEvent.click(screen.getByText('Filtrar'));
  await screen.findByText('Suite 1');
  await userEvent.click(screen.getByLabelText('Limpiar filtros'));
  await waitFor(() => expect(get).toHaveBeenCalledTimes(4));
  expect(get.mock.calls.map(([, p]) => p.pagina)).toEqual([1,2,1,1]);
  expect(get.mock.calls[2][1]).toMatchObject({ promocion: 'Activa', porPagina: 6, vista: 'promociones' });
});

it('finalizar el último resultado recupera la página anterior', async () => {
  const get = cargar();
  vi.spyOn(points, 'cancelarPromocion').mockResolvedValue({ message: 'Finalizada correctamente' });
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();
  render(<ListPromotion />);
  await screen.findByText('Suite 1');
  await userEvent.click(screen.getByRole('button', { name: '2' }));
  await screen.findByText('Suite 2');
  get.mockResolvedValueOnce({ cuartos: [], paginacion: { pagina: 2, totalPaginas: 1, porPagina: 6, total: 6 } });
  await userEvent.click(screen.getByText('Finalizar'));
  await userEvent.click(screen.getByText('Confirmar finalización'));
  await screen.findByText('Suite 1');
  expect(points.cancelarPromocion).toHaveBeenCalledWith(4);
  expect(get.mock.calls.map(([, p]) => p.pagina)).toEqual([1,2,2,1]);
});

it('una recarga por confirmar no cambia el saldo ni se anuncia como depósito', async () => {
  cargar();
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();
  const recargar = vi.spyOn(points, 'recargarPuntos')
    .mockRejectedValueOnce(new Error('sin red'))
    .mockResolvedValue({ message: 'Solicitud registrada.', estado: 'Pendiente', fecha_recarga: '2026-12-20T10:00:00Z' });
  render(<ListPromotion />);
  await screen.findByText('Suite 1');
  await userEvent.click(screen.getByRole('button', { name: /Recargar puntos/ }));
  await userEvent.type(screen.getByLabelText('Monto en soles'), '15');
  await userEvent.click(screen.getByText('Solicitar 30 puntos'));
  await screen.findByText('sin red');
  await userEvent.click(screen.getByText('Solicitar 30 puntos'));
  expect(await screen.findByText('Solicitud registrada.')).toBeInTheDocument();
  expect(screen.getByText(/Última recarga · —/)).toBeInTheDocument();
  // el reintento lleva la misma clave: el servidor no la registra dos veces
  expect(recargar.mock.calls[0][0]).toMatchObject({ monto_soles: 15, clave: expect.any(String) });
  expect(recargar.mock.calls[1][0].clave).toBe(recargar.mock.calls[0][0].clave);
});
