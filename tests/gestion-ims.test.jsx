import { afterEach, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Usuarios from '@/presentation/components/supervision/Usuarios';
import Propiedades from '@/presentation/components/supervision/Propiedades';
import PublicarTexto from '@/presentation/components/supervision/PublicarTexto';
import { huellaDe } from '@/shared/huella';
import { api } from '@/infrastructure/http';

afterEach(() => vi.restoreAllMocks());
const pintar = (vista) => render(<MemoryRouter>{vista}</MemoryRouter>);
const auth = { auth: true };

it('suspende con un motivo y reactiva sin pedirlo', async () => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  const cuenta = { correo: 'a@example.org', correo_verificado: true, fecha_registro: '2026-12-01T10:00:00Z', propiedades: 2, reservas: 0 };
  vi.spyOn(api, 'get').mockResolvedValue({ items: [
    { ...cuenta, usuario_id: 7, nombre: 'Ana', rol_id: 2 },
    { ...cuenta, usuario_id: 8, nombre: 'Beto', rol_id: 1, suspendida_desde: '2026-12-02T10:00:00Z', suspension_motivo: 'Datos falsos' },
    { ...cuenta, usuario_id: 9, nombre: 'Eva', rol_id: 3 }] });
  const put = vi.spyOn(api, 'put').mockResolvedValue({});
  const borrar = vi.spyOn(api, 'delete').mockResolvedValue({});
  pintar(<Usuarios />);
  await userEvent.click(await screen.findByRole('button', { name: 'Suspender a Ana' }));
  expect(screen.queryByRole('button', { name: 'Suspender a Eva' })).not.toBeInTheDocument();
  const formulario = within(screen.getByRole('form', { name: 'Suspender a Ana' }));
  expect(formulario.getByText(/Sus 2 propiedades y sus cuartos dejarán de verse/)).toBeVisible();
  await userEvent.type(formulario.getByRole('textbox'), 'Publica cuartos que no existen');
  await userEvent.click(formulario.getByRole('button', { name: 'Suspender cuenta' }));
  expect(await screen.findByText('Ana ya no puede entrar.')).toBeInTheDocument();
  expect(put).toHaveBeenCalledWith('/ims/admin/usuarios/7/suspension', { motivo: 'Publica cuartos que no existen' }, auth);

  await userEvent.click(await screen.findByRole('button', { name: 'Reactivar a Beto' }));
  expect(screen.getByText(/Suspendida por: Datos falsos/)).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Reactivar cuenta' }));
  expect(await screen.findByText('Beto ya puede volver a entrar.')).toBeInTheDocument();
  expect(borrar).toHaveBeenCalledWith('/ims/admin/usuarios/8/suspension', auth);
});

it('solo deja elegir inspector en lo que espera inspección', async () => {
  vi.spyOn(api, 'get').mockImplementation(async (ruta) => (ruta.includes('/inspectores')
    ? { inspectores: [{ usuario_id: 6, nombre: 'Ines' }, { usuario_id: 7, nombre: 'Irma' }] }
    : { items: [{ propiedad_id: 2, nombre: 'Las tunas', cuartos: 1, partner_id: 7, por_verificar: true, inspector_id: null, estado_verificacion: 'Pendiente' },
      { propiedad_id: 1, nombre: 'El patio', cuartos: 1, por_verificar: false, inspector_id: null, estado_verificacion: 'Verificado' }] }));
  const put = vi.spyOn(api, 'put').mockResolvedValue({});
  pintar(<Propiedades />);
  const elegir = await screen.findByRole('combobox', { name: 'Quién revisa Las tunas' });
  expect(screen.getAllByRole('combobox')).toHaveLength(1);
  await waitFor(() => expect(elegir).toBeEnabled());
  expect(within(elegir).queryByRole('option', { name: 'Irma' })).not.toBeInTheDocument();
  await userEvent.selectOptions(elegir, 'Ines');
  expect(await screen.findByText('Las tunas la revisará Ines.')).toBeInTheDocument();
  expect(put).toHaveBeenCalledWith('/ims/admin/propiedades/2/inspector', { inspector_id: 6 }, auth);
});

it('un cambio de nombre no se reparte: lleva a su bandeja', async () => {
  vi.spyOn(api, 'get').mockImplementation(async (ruta) => (ruta.includes('/inspectores') ? { inspectores: [{ usuario_id: 6, nombre: 'Ines' }] }
    : { items: [{ propiedad_id: 2, nombre: 'Las tunas', cuartos: 1, por_verificar: true, revisa: 'administracion', estado_verificacion: 'Pendiente' }] }));
  pintar(<Propiedades />);
  expect(await screen.findByRole('link', { name: 'Revisar el nombre' })).toHaveAttribute('href', '/IMS/admin/nombres');
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
});

it('no publica un texto legal con datos pendientes y firma el que sí está completo', async () => {
  const paginas = { '/legal/terms': { titulo: 'Términos', inicio: ['De {{RUC}}'] }, '/legal/privacy': { titulo: 'Privacidad', inicio: ['Completo'] } };
  const post = vi.spyOn(api, 'post').mockResolvedValue({ documento: { documento_id: 5 } });
  const put = vi.spyOn(api, 'put').mockResolvedValue({});
  const alPublicar = vi.fn();
  pintar(<PublicarTexto paginas={paginas} documentos={[]} alPublicar={alPublicar} />);
  expect(screen.getByText(/falta un dato/)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Publicar' })).not.toBeInTheDocument();

  await userEvent.selectOptions(screen.getByLabelText('Texto'), 'Política de privacidad');
  await userEvent.type(screen.getByLabelText('Versión'), '1.0');
  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
  expect(post).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('checkbox'));
  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
  await waitFor(() => expect(alPublicar).toHaveBeenCalledWith('Política de privacidad 1.0 ya está vigente.'));
  expect(post).toHaveBeenCalledWith('/legal/documentos', expect.objectContaining({ tipo: 'privacidad', version: '1.0', huella: await huellaDe(paginas['/legal/privacy']) }), auth);
  expect(put).toHaveBeenCalledWith('/legal/documentos/5/publicar', {}, auth);
});

it('las propiedades se buscan y se filtran, con su foto y su partner', async () => {
  const get = vi.spyOn(api, 'get').mockImplementation(async (ruta) => (ruta.includes('/inspectores') ? { inspectores: [] }
    : { items: [{ propiedad_id: 2, nombre: null, direccion: 'Jr. Huascar 111', zona: 'Jesús María', partner: 'Lucia Ramos', foto: 'https://fotos.test/casa.jpg', cuartos: 3, estado_verificacion: 'Verificado' }] }));
  pintar(<Propiedades />);
  expect(await screen.findByText('Jr. Huascar 111')).toBeInTheDocument();
  expect(screen.getByText('Lucia Ramos')).toBeInTheDocument();
  expect(document.querySelector('img[src="https://fotos.test/casa.jpg"]')).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Buscar'), 'huascar');
  await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
  await waitFor(() => expect(get).toHaveBeenCalledWith(expect.stringMatching(/buscar=huascar/), auth));
  await userEvent.click(screen.getByLabelText('Por verificar'));
  await waitFor(() => expect(get).toHaveBeenCalledWith(expect.stringMatching(/buscar=huascar.*estado=pendientes/), auth));
});
