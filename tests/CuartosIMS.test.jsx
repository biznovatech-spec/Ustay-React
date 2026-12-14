import { expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import * as api from '@/infrastructure/services/property.service';
import RoomContent from '@/presentation/partner/content/RoomContent';

vi.mock('@/presentation/partner/components/room/RegisterRoom', () => ({
  default: ({ direccion }) => <p>Registro en {direccion}</p>,
}));

it('filtra cuartos y habilita el registro al elegir una propiedad verificada', async () => {
  localStorage.setItem('userId', '1');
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
  await userEvent.selectOptions(screen.getByLabelText('Propiedad'), '2');
  await waitFor(() => expect(get).toHaveBeenLastCalledWith('1', { propiedadId: 2, pagina: 1, porPagina: 6 }));
  await userEvent.click(registrar);
  expect(screen.getByText('Registro en Lima')).toBeInTheDocument();
  localStorage.removeItem('userId');
  vi.restoreAllMocks();
});
