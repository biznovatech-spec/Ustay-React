import { it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Card from '@/presentation/partner/components/property/PropertyRoomCard';
import Inspecciones from '@/presentation/components/profile/Inspecciones';
import * as api from '@/infrastructure/services/property.service';

afterEach(() => vi.restoreAllMocks());
function tarjeta(estado) {
  const onCambio = vi.fn();
  const propiedad = { propiedad_id: 7, estado_verificacion: estado, direccion: 'Calle 1' };
  render(<MemoryRouter><Card propiedad={propiedad} numero={1} onCambio={onCambio} /></MemoryRouter>);
  return onCambio;
}

it.each([
  ['Verificado', true, false, false],
  ['Aprobada', true, false, false],
  ['Pendiente', false, false, false],
  ['En revisión', false, false, false],
  ['Rechazado', true, true, true],
  [null, true, true, true],
])('acciones para %s', (estado, editar, eliminar, solicitar) => {
  tarjeta(estado);
  expect(!!screen.queryByLabelText('Editar')).toBe(editar);
  expect(!!screen.queryByLabelText('Eliminar')).toBe(eliminar);
  expect(!!screen.queryByText(/Verificar|Reenviar/)).toBe(solicitar);
});

it('envía la solicitud y refresca la página', async () => {
  const pedir = vi.spyOn(api, 'solicitarVerificacion').mockResolvedValue({});
  const actualizar = tarjeta('No verificado');
  await userEvent.click(screen.getByText('Verificar'));
  expect(pedir).toHaveBeenCalledWith(7);
  expect(actualizar).toHaveBeenCalledWith(false);
});

it('cancelar la eliminación conserva la tarjeta', async () => {
  const eliminar = vi.spyOn(api, 'deleteProperty').mockResolvedValue({});
  tarjeta(null);
  await userEvent.click(screen.getByLabelText('Eliminar'));
  await userEvent.click(screen.getByText('Cancelar'));
  expect(eliminar).not.toHaveBeenCalled();
});

it('exige motivo para rechazar y retira la solicitud resuelta', async () => {
  vi.spyOn(api, 'pendientes').mockResolvedValue({ propiedades: [{ propiedad_id: 7, direccion: 'Calle 1' }] });
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const resolver = vi.spyOn(api, 'resolver').mockResolvedValue({});
  render(<Inspecciones />);
  await userEvent.click(await screen.findByText('Rechazar'));
  expect(resolver).not.toHaveBeenCalled();
  await userEvent.type(screen.getByRole('textbox'), 'Falta foto');
  await userEvent.click(screen.getByText('Rechazar'));
  expect(resolver).toHaveBeenCalledWith(7, 'Rechazado', 'Falta foto');
  await waitFor(() => expect(screen.getByText('No hay solicitudes pendientes.')).toBeInTheDocument());
});

it('conserva notas por propiedad y permite buscar sin tildes', async () => {
  vi.spyOn(api, 'pendientes').mockResolvedValue({ propiedades: [
    { propiedad_id: 1, direccion: 'Calle A' }, { propiedad_id: 2, direccion: 'Jirón B' },
  ] });
  render(<Inspecciones />);
  await userEvent.type(await screen.findByRole('textbox'), 'Revisar');
  await userEvent.click(screen.getByLabelText('Siguiente'));
  expect(screen.getByRole('textbox')).toHaveValue('');
  await userEvent.click(screen.getByLabelText('Anterior'));
  expect(screen.getByRole('textbox')).toHaveValue('Revisar');
  await userEvent.type(screen.getByRole('searchbox'), 'jiron');
  expect(screen.getByText('Jirón B')).toBeInTheDocument();
});

it('conserva la solicitud si falla la aprobación y permite reintentar', async () => {
  vi.spyOn(api, 'pendientes').mockResolvedValue({ propiedades: [{ propiedad_id: 3, direccion: 'Calle B' }] });
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const resolver = vi.spyOn(api, 'resolver').mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValue({});
  render(<Inspecciones />);
  await userEvent.click(await screen.findByText('Aprobar'));
  expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión');
  await userEvent.click(screen.getByText('Aprobar'));
  expect(resolver).toHaveBeenCalledWith(3, 'Aprobado', '');
  expect(await screen.findByText('No hay solicitudes pendientes.')).toBeInTheDocument();
});
