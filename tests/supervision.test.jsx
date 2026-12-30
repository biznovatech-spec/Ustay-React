import { afterEach, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Usuarios from '@/presentation/components/supervision/Usuarios';
import Reservas from '@/presentation/components/supervision/Reservas';
import TextosLegales from '@/presentation/components/supervision/TextosLegales';
import Testimonios from '@/presentation/components/supervision/Testimonios';
import Recargas from '@/presentation/components/supervision/Recargas';
import { api } from '@/infrastructure/http';

afterEach(() => vi.restoreAllMocks());
const pintar = (vista) => render(<MemoryRouter>{vista}</MemoryRouter>);

it('busca una cuenta y cambia su rol solo al confirmar', async () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const get = vi.spyOn(api, 'get').mockResolvedValue({ items: [
    { usuario_id: 7, nombre: 'Ana Dos', correo: 'ana@example.org', correo_verificado: false, rol_id: 2, fecha_registro: '2026-12-01T10:00:00Z', propiedades: 3, reservas: 0 }] });
  const put = vi.spyOn(api, 'put').mockResolvedValue({});
  pintar(<Usuarios />);
  await userEvent.type(screen.getByLabelText('Buscar'), 'ana');
  await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
  await waitFor(() => expect(get).toHaveBeenCalledWith(expect.stringContaining('buscar=ana'), { auth: true }));

  await userEvent.click(await screen.findByRole('button', { name: 'Cambiar el rol de Ana Dos' }));
  const formulario = within(screen.getByRole('form', { name: 'Cambiar el rol de Ana Dos' }));
  expect(formulario.getByRole('button', { name: 'Cambiar rol' })).toBeDisabled();
  await userEvent.selectOptions(formulario.getByLabelText('Nuevo rol'), 'Usuario');
  expect(formulario.getByText(/Sus 3 propiedades seguirán registradas/)).toBeVisible();
  expect(put).not.toHaveBeenCalled();
  await userEvent.click(formulario.getByRole('button', { name: 'Cambiar rol' }));
  expect(await screen.findByText('Ana Dos ahora es usuario.')).toBeInTheDocument();
  expect(put).toHaveBeenCalledWith('/usuario/update-role/7', { rol_id: 1 }, { auth: true });
});

it('muestra en qué va cada reserva y la filtra por estado', async () => {
  const base = { cuarto: 'Patio', estudiante: 'Dani', partner: 'Ana', fecha_solicitud: '2026-12-01T10:00:00Z' };
  const get = vi.spyOn(api, 'get').mockResolvedValue({ items: [
    { ...base, reserva_id: 1, estado: 'Pendiente', acuerdo: null },
    { ...base, reserva_id: 2, estado: 'Aceptada', acuerdo: null },
    { ...base, reserva_id: 3, estado: 'Aceptada', acuerdo: 'confirmada', confirmada_en: '2026-12-02T10:00:00Z' }] });
  pintar(<Reservas />);
  expect(await screen.findByText('Aún sin propuesta')).toBeInTheDocument();
  expect(screen.getByText(/^Condiciones confirmadas el 2\/12\/26/)).toBeInTheDocument();
  await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Aceptada');
  await waitFor(() => expect(get).toHaveBeenCalledWith(expect.stringContaining('estado=Aceptada'), { auth: true }));
});

it('distingue el texto legal vigente del reemplazado y del borrador', async () => {
  const doc = (documento_id, version, vigente_desde) => ({ documento_id, version, vigente_desde, tipo: 'terminos', clase: 'terminos', titulo: 'Términos', ruta: '/legal/terms', aceptaciones: 0 });
  vi.spyOn(api, 'get').mockResolvedValue({ documentos: [doc(3, '3', null), doc(2, '2', '2026-12-02T00:00:00Z'), doc(1, '1', '2026-12-01T00:00:00Z')] });
  pintar(<TextosLegales />);
  await screen.findByText('Vigente');
  expect(screen.getAllByRole('row').slice(1).map((f) => f.querySelector('.ims-estado').textContent)).toEqual(['Borrador', 'Vigente', 'Reemplazado']);
  expect(screen.queryByText(/siguen en borrador/)).not.toBeInTheDocument();
});

it('oculta un testimonio de la portada sin borrarlo', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ testimonios: [{ testimonio_id: 4, nombre: 'Rosa', cargo: 'Partner', testimonio: 'Muy bien', visible: true }] });
  const put = vi.spyOn(api, 'put').mockResolvedValue({});
  pintar(<Testimonios />);
  await userEvent.click(await screen.findByRole('button', { name: 'Ocultar el testimonio de Rosa' }));
  expect(await screen.findByRole('button', { name: 'Mostrar el testimonio de Rosa' })).toBeInTheDocument();
  expect(put).toHaveBeenCalledWith('/testimonio/4', { visible: false }, { auth: true });
});

const recarga = (extra) => ({
  recarga_id: 40, partner_id: 2, nombre: 'Lucia Ramos', monto_soles: '1000000.00',
  puntos_obtenidos: 2000000, estado: 'Acreditada', origen: 'Solicitud',
  fecha_recarga: '2026-12-13T22:49:00Z', ...extra,
});

it('una recarga acreditada solo se anula con un motivo escrito', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [recarga()] });
  const put = vi.spyOn(api, 'put').mockResolvedValue({ recarga: { saldo: 1370 } });
  pintar(<Recargas />);

  // no se anula de un clic: primero hay que pedirlo y decir por que
  await userEvent.click(await screen.findByRole('button', { name: 'Anular' }));
  expect(screen.getByText(/Se retiran 2,000,000 puntos/)).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Anular recarga' }));
  expect(put).not.toHaveBeenCalled();
  expect(await screen.findByRole('alert')).toHaveTextContent('Escribe por qué se anula esta recarga.');

  await userEvent.type(screen.getByLabelText('Motivo de la anulación'), 'el pago nunca llego');
  await userEvent.click(screen.getByRole('button', { name: 'Anular recarga' }));
  await waitFor(() => expect(put).toHaveBeenCalledWith('/ims/admin/recargas/40/anular', { motivo: 'el pago nunca llego' }, { auth: true }));
  expect(await screen.findByRole('status')).toHaveTextContent('El partner queda con 1,370 puntos');
});

it('se puede desistir de anular, y una pendiente no ofrece anular', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [recarga()] });
  const put = vi.spyOn(api, 'put').mockResolvedValue({});
  const { unmount } = pintar(<Recargas />);
  await userEvent.click(await screen.findByRole('button', { name: 'Anular' }));
  await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
  expect(screen.queryByLabelText('Motivo de la anulación')).not.toBeInTheDocument();
  expect(put).not.toHaveBeenCalled();
  unmount();

  // lo pendiente todavia no sumo puntos: se rechaza, no se anula
  vi.spyOn(api, 'get').mockResolvedValue({ items: [recarga({ estado: 'Pendiente' })] });
  pintar(<Recargas />);
  expect(await screen.findByRole('button', { name: 'Rechazar' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Anular' })).not.toBeInTheDocument();
});

it('una recarga anulada se queda en la lista con su motivo', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [recarga({ estado: 'Anulada', motivo_anulacion: 'recarga de prueba' })] });
  pintar(<Recargas />);
  expect(await screen.findByText('Anulada')).toBeVisible();
  expect(screen.getByText(/Anulada: recarga de prueba/)).toBeVisible();
  expect(screen.getByText(/2,000,000 puntos/)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Anular' })).not.toBeInTheDocument();
});
