import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { it, vi, expect } from 'vitest';
import Dashboard from '@/presentation/partner/content/DashboardContent';
import { fetchDashboard } from '@/infrastructure/services/partner.service';

vi.mock('@/infrastructure/services/partner.service', () => ({ fetchDashboard: vi.fn() }));

it('filtra el ranking y recalcula la participación sobre las reseñas filtradas', async () => {
  const user = userEvent.setup();
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, tipo_cuarto_id: 4, tipo: 'Minidepartamento', disponibilidad: 1, nombre: 'Vista', precio: 400, resenas: 3, promedio: 5 },
    { cuarto_id: 2, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 0, nombre: 'Jardín', precio: 300, resenas: 1, promedio: 4 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  expect(await screen.findByText('75%')).toBeVisible();
  expect(screen.getByText('Vista')).toHaveAttribute('href', '/IMS/room/1');
  await user.selectOptions(screen.getByLabelText('Tipo'), 'Simple');
  expect(screen.getByText('100%')).toBeVisible();
  await user.selectOptions(screen.getByLabelText('Estado'), '1');
  await user.click(screen.getByText('Limpiar filtros'));
  expect(screen.getByText('25%')).toBeVisible();
});

it('permite reintentar y muestra el panel sin anuncios', async () => {
  fetchDashboard.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({ propiedades: 0, cuartos: [] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  await userEvent.click(await screen.findByText('Reintentar'));
  expect(await screen.findByText('Ir a Cuartos')).toHaveAttribute('href', '/IMS/room');
});

it('el menu lateral solo lleva a las secciones de esta pagina', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 1, nombre: 'Vista', precio: 400, resenas: 0, promedio: 0 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);

  const menu = await screen.findByRole('navigation', { name: 'Secciones del panel' });
  const destinos = [...menu.querySelectorAll('a')].map((a) => a.getAttribute('href'));
  expect(destinos).toEqual(['#contador', '#ranking', '#disponibilidad']);
});

it('cuenta las vistas y las nombra igual en la tarjeta y en la tabla', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 1, nombre: 'Vista', precio: 400, resenas: 0, promedio: 0, vistas: 7 },
    { cuarto_id: 2, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 1, nombre: 'Jardín', precio: 300, resenas: 0, promedio: 0, vistas: 5 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);

  await screen.findByRole('columnheader', { name: 'Vistas' });
  const contador = [...document.querySelectorAll('.ims-panel-cifra')].find((c) => c.textContent.startsWith('Vistas'));
  expect(contador.querySelector('strong')).toHaveTextContent('12');
  expect(screen.queryByText(/Vistas únicas/)).not.toBeInTheDocument();
});

it('la barra de disponibilidad dice en palabras lo que dibuja', async () => {
  fetchDashboard.mockResolvedValueOnce({ propiedades: 1, cuartos: [
    { cuarto_id: 1, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 1, nombre: 'Vista', precio: 400, resenas: 0, promedio: 0 },
    { cuarto_id: 2, tipo_cuarto_id: 1, tipo: 'Simple', disponibilidad: 0, nombre: 'Jardín', precio: 300, resenas: 0, promedio: 0 },
  ] });
  render(<MemoryRouter><Dashboard /></MemoryRouter>);

  expect(await screen.findByRole('img', { name: '1 de 2 cuartos disponibles' })).toBeInTheDocument();
});
