import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, it, vi, expect } from 'vitest';
import Dashboard from '@/presentation/partner/content/DashboardContent';
import { fetchDashboard } from '@/infrastructure/services/partner.service';
import { fetchConversaciones } from '@/infrastructure/services/chat.service';
import { solicitudesCompatibles } from '@/infrastructure/services/encuentra.service';

vi.mock('@/infrastructure/services/partner.service', () => ({ fetchDashboard: vi.fn() }));
vi.mock('@/infrastructure/services/chat.service', () => ({ fetchConversaciones: vi.fn() }));
vi.mock('@/infrastructure/services/encuentra.service', () => ({ solicitudesCompatibles: vi.fn() }));
const chat = vi.hoisted(() => ({ conversaciones: [], setAbierto: vi.fn(), verConversacion: vi.fn(), volver: vi.fn() }));
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => chat }));

beforeEach(() => {
  vi.clearAllMocks();
  fetchConversaciones.mockResolvedValue({ conversaciones: [] });
  solicitudesCompatibles.mockResolvedValue({ solicitudes: [], paginacion: { total: 0 } });
});

it('filtra el ranking y recalcula la participación sobre las reseñas filtradas', async () => {
  const user = userEvent.setup();
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, tipo_cuarto_id: 4, tipo: 'Minidepartamento', disponibilidad: 1, nombre: 'Vista', precio: 400, resenas: 3, promedio: 5 },
    { cuarto_id: 2, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 0, nombre: 'Jardín', precio: 300, resenas: 1, promedio: 4 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  expect(await screen.findByText('75%')).toBeVisible();
  expect(screen.getByText('Vista')).toHaveAttribute('href', '/IMS/room/1');
  await user.click(screen.getByLabelText('Tipo'));
  await user.click(screen.getByRole('option', { name: 'Simple' }));
  expect(screen.getByText('100%')).toBeVisible();
  await user.click(screen.getByLabelText('Estado'));
  await user.click(screen.getByRole('option', { name: 'Disponible' }));
  await user.click(screen.getByText('Limpiar filtros'));
  expect(screen.getByText('25%')).toBeVisible();
});

it('permite reintentar y muestra el panel sin anuncios', async () => {
  fetchDashboard.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ propiedades: 0, cuartos: [] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  await userEvent.click(await screen.findByText('Reintentar'));
  expect(await screen.findByText('Ir a Cuartos')).toHaveAttribute('href', '/IMS/room');
});


it('suma las vistas y permite elegir la métrica', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 1, nombre: 'Vista', precio: 400, resenas: 0, promedio: 0, vistas: 7 },
    { cuarto_id: 2, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 1, nombre: 'Jardín', precio: 300, resenas: 0, promedio: 0, vistas: 5 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);

  await screen.findByRole('columnheader', { name: 'Vistas' });
  const contador = [...document.querySelectorAll('.ims-panel-cifra')].find((c) => c.textContent.startsWith('Actividad'));
  expect(contador.querySelector('strong')).toHaveTextContent('12');
  expect(screen.queryByText(/Vistas únicas/)).not.toBeInTheDocument();
});

it('la barra de disponibilidad dice en palabras lo que dibuja', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 1, nombre: 'Vista', precio: 400, resenas: 0, promedio: 0 },
    { cuarto_id: 2, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 0, nombre: 'Jardín', precio: 300, resenas: 0, promedio: 0 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);

  expect(await screen.findByRole('img', { name: '1 de 2 cuartos disponibles' })).toHaveTextContent('50%');
  expect(screen.getByRole('img', { name: 'Simple · 1 de 2 libres' })).toHaveTextContent('50%');
  expect(screen.queryByRole('navigation', { name: 'Secciones del panel' })).not.toBeInTheDocument();
});

it('compara anuncios por vistas y reseñas y permite abrir el seleccionado', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, nombre: 'Jardín', vistas: 9, resenas: 4, precio: 300 },
    { cuarto_id: 2, nombre: 'Patio', vistas: 15, resenas: 2, precio: 400 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  const patio = await screen.findByRole('button', { name: 'Patio, 15 vistas' });
  expect(patio).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(screen.getByRole('button', { name: 'Jardín, 9 vistas' }));
  expect(screen.getByText('#2 · Jardín').closest('a')).toHaveAttribute('href', '/IMS/room/1');
  await userEvent.click(screen.getByLabelText('Métrica por anuncio'));
  await userEvent.click(screen.getByRole('option', { name: 'Reseñas' }));
  expect(screen.getByRole('button', { name: 'Jardín, 4 reseñas' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('#1 · Jardín')).toBeVisible();
});

it('pone arriba lo que espera respuesta y abre el chat de la reserva', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [{ cuarto_id: 1, nombre: 'Vista', precio: 400, resenas: 0, disponibilidad: 1 }] });
  fetchConversaciones.mockResolvedValue({ conversaciones: [
    { conversacion_id: 8, cuarto_id: 1, soy_dueno: true, reserva_estado: 'Pendiente', sin_leer: 2 },
    { conversacion_id: 9, cuarto_id: 1, soy_dueno: true, reserva_estado: null, sin_leer: 1 },
  ] });
  solicitudesCompatibles.mockResolvedValue({ solicitudes: [{ ofrecidos: 0 }, { ofrecidos: 1 }], paginacion: { total: 2 } });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);

  await userEvent.click(await screen.findByRole('button', { name: 'Reservas por responder 1' }));
  expect(chat.verConversacion).toHaveBeenCalledWith(8);
  expect(chat.setAbierto).toHaveBeenCalledWith(true);
  expect(screen.getByRole('button', { name: 'Mensajes sin leer 3' })).toBeVisible();
  expect(await screen.findByRole('link', { name: 'Estudiantes que buscan un cuarto como el tuyo 1' })).toHaveAttribute('href', '/IMS/encuentra');
});

it('si el chat no responde no dice que todo está al día', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [{ cuarto_id: 1, nombre: 'Vista', precio: 400, resenas: 0, disponibilidad: 1 }] });
  fetchConversaciones.mockRejectedValue(new Error('sin red'));
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  expect(await screen.findAllByText('No se pudo consultar')).toHaveLength(2);
  expect(screen.queryByText('Todo está al día.')).not.toBeInTheDocument();
});
