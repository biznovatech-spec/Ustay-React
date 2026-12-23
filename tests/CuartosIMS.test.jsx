import { expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import * as api from '@/infrastructure/services/property.service';
import RoomCard from '@/presentation/partner/components/room/RoomCard';
import * as cuartosApi from '@/infrastructure/services/room.service';
import RoomContent from '@/presentation/partner/content/RoomContent';

vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: true, usuarioId: 1 }),
  useUsuarioId: () => 1,
}));

vi.mock('@/presentation/partner/components/room/RegisterRoom', () => ({
  default: ({ direccion }) => <p>Registro en {direccion}</p>,
}));

it('filtra cuartos y habilita el registro al elegir una propiedad verificada', async () => {
  vi.spyOn(api, 'getPropertiesByPartner').mockResolvedValue({ propiedades: [
    { propiedad_id: 2, direccion: 'Lima', estado_verificacion: 'Verificado' },
  ] });
  const get = vi.spyOn(api, 'getRoomsByPartner').mockResolvedValue({ cuartos: [
    { cuarto_id: 3, nombre: 'Suite', disponibilidad: 1, valoracion: 4, promocion: { estado: 'Activa' } },
  ] });
  render(<MemoryRouter><RoomContent /></MemoryRouter>);
  const registrar = screen.getByRole('button', { name: 'Registrar cuarto' });
  expect(registrar).toBeDisabled();
  expect(await screen.findByText('Destacado')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Editar Suite' })).toHaveAttribute('href', '/IMS/room/editar-cuarto/3');
  await userEvent.click(screen.getByLabelText('Propiedad'));
  await userEvent.click(screen.getByRole('option', { name: 'Lima' }));
  await waitFor(() => expect(get).toHaveBeenLastCalledWith(1, { propiedadId: 2, pagina: 1, porPagina: 6 }));
  await userEvent.click(registrar);
  expect(screen.getByText('Registro en Lima')).toBeInTheDocument();
  vi.restoreAllMocks();
});

it('permite cancelar y confirma la eliminación del cuarto antes de refrescar', async () => {
  const eliminar = vi.spyOn(cuartosApi, 'deleteRoom').mockResolvedValue({});
  const avisar = vi.fn();
  const refrescar = vi.fn();
  render(<MemoryRouter><RoomCard cuarto={{cuarto_id:3,nombre:'Suite'}} avisar={avisar} onDeleted={refrescar} /></MemoryRouter>);
  await userEvent.click(screen.getByRole('button', {name:'Eliminar Suite'}));
  await userEvent.click(screen.getByRole('button', {name:'Cancelar'}));
  expect(eliminar).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', {name:'Eliminar Suite'}));
  await userEvent.click(screen.getByRole('button', {name:'Sí, eliminar'}));
  await waitFor(() => expect(refrescar).toHaveBeenCalledOnce());
  expect(eliminar).toHaveBeenCalledWith(3);
  expect(avisar).toHaveBeenCalledWith(expect.objectContaining({tipo:'success'}));
  eliminar.mockRestore();
});
