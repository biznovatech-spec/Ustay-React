import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, it, vi, expect } from 'vitest';
import Dashboard from '@/presentation/partner/content/DashboardContent';
import { fetchDashboard } from '@/infrastructure/services/partner.service';
import { fetchConversaciones } from '@/infrastructure/services/chat.service';
import { solicitudesCompatibles } from '@/infrastructure/services/encuentra.service';
import { diaDePeru } from '@/shared/fechas';

vi.mock('@/infrastructure/services/partner.service', () => ({ fetchDashboard: vi.fn() }));
vi.mock('@/infrastructure/services/chat.service', () => ({ fetchConversaciones: vi.fn() }));
vi.mock('@/infrastructure/services/encuentra.service', () => ({ solicitudesCompatibles: vi.fn() }));
const chat = vi.hoisted(() => ({ conversaciones: [], setAbierto: vi.fn(), verConversacion: vi.fn(), volver: vi.fn() }));
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => chat }));
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => ({ user: { nombre: 'Lucia María' } }) }));

beforeEach(() => {
  vi.clearAllMocks();
  fetchConversaciones.mockResolvedValue({ conversaciones: [] });
  solicitudesCompatibles.mockResolvedValue({ solicitudes: [], paginacion: { total: 0 } });
});

const abrir = cuartos => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
};
const cuarto = datos => ({ cuarto_id: 1, nombre: 'Vista', precio: 400, tipo: 'Simple', disponibilidad: 1, resenas: 0, promedio: null, vistas: 0, ...datos });
const nombres = () => screen.getAllByRole('article').map(a => a.querySelector('h2').textContent);

it('filtra y ordena los cuartos con su foto', async () => {
  abrir([
    cuarto({ cuarto_id: 1, tipo: 'Minidepartamento', nombre: 'Vista', vistas: 9, resenas: 3, promedio: 4, foto: 'https://fotos.test/vista.jpg' }),
    cuarto({ cuarto_id: 2, disponibilidad: 0, nombre: 'Jardín', vistas: 12, resenas: 1, promedio: 5 }),
  ]);
  expect(await screen.findByRole('link', { name: 'Vista' })).toHaveAttribute('href', '/IMS/room/1');
  expect(document.querySelector('img[src="https://fotos.test/vista.jpg"]')).toBeInTheDocument();
  expect(nombres()).toEqual(['Jardín', 'Vista']);
  await userEvent.click(screen.getByLabelText('Tipo'));
  await userEvent.click(screen.getByRole('option', { name: 'Simple' }));
  expect(nombres()).toEqual(['Jardín']);
  await userEvent.click(screen.getByLabelText('Estado'));
  await userEvent.click(screen.getByRole('option', { name: 'Disponible' }));
  await userEvent.click(screen.getByText('Limpiar filtros'));
  await userEvent.click(screen.getByLabelText('Ordenar'));
  await userEvent.click(screen.getByRole('option', { name: 'Mejor valorados' }));
  expect(nombres()).toEqual(['Jardín', 'Vista']);
});

it('permite reintentar y sin propiedades invita a registrar la primera', async () => {
  fetchDashboard.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ propiedades: 0, cuartos: [] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  await userEvent.click(await screen.findByText('Reintentar'));
  expect(await screen.findByRole('heading', { name: 'Registra tu primera propiedad' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Empezar' })).toHaveAttribute('href', '/IMS/property');
  expect(screen.queryByText('Todo está al día.')).not.toBeInTheDocument();
});

it('resume disponibles, vistas de la semana y opiniones', async () => {
  abrir([
    cuarto({ cuarto_id: 1, vistas: 7, vistas_semana: 2, resenas: 3, promedio: 5, guardados: 1 }),
    cuarto({ cuarto_id: 2, vistas: 5, vistas_semana: 1, resenas: 1, promedio: 3, disponibilidad: 0, guardados: 4 }),
  ]);
  const cifras = within(await screen.findByRole('list', { name: 'Tus cifras' })).getAllByRole('link');
  expect(cifras.map(c => c.textContent)).toEqual(['1de 2 cuartos disponibles', '3vistas esta semana12 en total', '4.5de 5 en 4 reseñas']);
  expect(screen.getByText('7 vistas, 2 esta semana')).toBeInTheDocument();
  expect(screen.getByText('4 personas lo guardaron')).toBeInTheDocument();
});

it('con un servidor anterior no inventa las vistas de la semana ni los guardados', async () => {
  abrir([cuarto({ vistas: 7 })]);
  expect(await screen.findByText('vistas en tus cuartos')).toBeVisible();
  expect(screen.queryByText(/esta semana|guardaron/)).not.toBeInTheDocument();
  expect(screen.getByText('Todavía sin reseñas')).toBeVisible();
});

it('dice cuántos días le quedan a un destacado', async () => {
  const dia = dias => diaDePeru(new Date(Date.now() + dias * 86400000));
  abrir([cuarto({ cuarto_id: 1, destacado_hasta: dia(4) }), cuarto({ cuarto_id: 2, destacado_hasta: dia(0) }), cuarto({ cuarto_id: 3 })]);
  expect(await screen.findByText('Destacado · quedan 4 días')).toBeVisible();
  expect(screen.getByText('Destacado · termina hoy')).toBeVisible();
  expect(screen.getAllByText(/Destacado/)).toHaveLength(2);
});

it('pone arriba lo más urgente, abre el chat de la reserva y deja lo demás a un toque', async () => {
  fetchConversaciones.mockResolvedValue({ conversaciones: [
    { conversacion_id: 8, cuarto_id: 1, cuarto_nombre: 'Vista', otro_nombre: 'Diego', soy_dueno: true, reserva_estado: 'Pendiente', reserva_paso: 'responder', sin_leer: 2 },
    { conversacion_id: 9, cuarto_id: 1, soy_dueno: true, reserva_estado: null, sin_leer: 1 },
  ] });
  solicitudesCompatibles.mockResolvedValue({ solicitudes: [{ ofrecidos: 0 }, { ofrecidos: 1 }], paginacion: { total: 2 } });
  abrir([cuarto()]);

  expect(screen.getByRole('heading', { name: 'Hola, Lucia' })).toBeVisible();
  expect(await screen.findByText('Diego espera que respondas su reserva de Vista.')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Responder' }));
  expect(chat.verConversacion).toHaveBeenCalledWith(8);
  expect(chat.setAbierto).toHaveBeenCalledWith(true);
  expect(screen.getByRole('button', { name: /Tienes 3 mensajes sin leer/ })).toBeVisible();
  expect(await screen.findByRole('link', { name: /Un estudiante busca un cuarto como el tuyo/ })).toHaveAttribute('href', '/IMS/encuentra');
});

it('no pide responder cuando le toca al estudiante, y dice que hacer cuando le toca al partner', async () => {
  const hilo = { conversacion_id: 8, cuarto_id: 1, cuarto_nombre: 'Vista', otro_nombre: 'Diego', soy_dueno: true, sin_leer: 0 };
  fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...hilo, reserva_estado: 'Pendiente', reserva_paso: 'enviar_comprobante' }] });
  abrir([cuarto()]);
  expect(await screen.findByText('Todo está al día.')).toBeVisible();
  cleanup();

  fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...hilo, reserva_estado: 'Pendiente', reserva_paso: 'revisar_comprobante' }] });
  abrir([cuarto()]);
  expect(await screen.findByText('Diego envió su comprobante de pago por Vista.')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Revisar' })).toBeVisible();
});

it('sin nada pendiente lo dice; si el chat no responde, no', async () => {
  abrir([cuarto()]);
  expect(await screen.findByText('Todo está al día.')).toBeVisible();
  cleanup();

  fetchConversaciones.mockRejectedValue(new Error('sin red'));
  abrir([cuarto()]);
  expect(await screen.findByText('No pudimos revisar tus reservas y mensajes.')).toBeVisible();
  expect(screen.queryByText('Todo está al día.')).not.toBeInTheDocument();
  fetchConversaciones.mockResolvedValue({ conversaciones: [] });
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('Todo está al día.')).toBeVisible();
});
