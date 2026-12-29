import { it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import StaffIMS from '@/presentation/components/StaffIMS';
import { api } from '@/infrastructure/http';// la barra del panel saca el nombre y la foto de la sesion
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => ({ user: { nombre: 'Ada', apellido_pa: 'Lovelace' } }) }));



vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => ({ abierto: false }) }));

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function abrir(ruta, esAdmin) {
  render(<MemoryRouter initialEntries={[ruta]}><Routes>
    <Route path={esAdmin ? '/IMS/admin/*' : '/IMS/inspector/*'} element={<StaffIMS esAdmin={esAdmin} />} />
  </Routes></MemoryRouter>);
}

it('abre el resumen y consulta las propiedades con paginación', async () => {
  const get = vi.spyOn(api, 'get').mockImplementation(async ruta => ruta.includes('/propiedades')
    ? { items: [{ propiedad_id: 7, nombre: 'Las tunas', cuartos: 4 }] } : { cuentas: 8 });
  abrir('/IMS/admin', true);
  expect(await screen.findByText('Cuentas totales')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: 'Propiedades', exact: true }));
  expect(await screen.findByText('Las tunas')).toBeInTheDocument();
  expect(get).toHaveBeenCalledWith(expect.stringContaining('pagina=1'), { auth: true });
});

const ana = { partner_id: 9, nombre: 'Ana Soto', correo: 'ana@example.org', puntos: 40 };
async function elegirAna() {
  await userEvent.type(screen.getByLabelText('Partner'), 'ana');
  await userEvent.click(await screen.findByRole('button', { name: /Ana Soto/ }));
}

it('ajusta puntos buscando al partner por su nombre', async () => {
  const get = vi.spyOn(api, 'get').mockImplementation(async ruta => ({ items: ruta.startsWith('/ims/admin/partners') ? [ana] : [] }));
  const post = vi.spyOn(api, 'post').mockResolvedValue({ ajuste_id: 1 });
  abrir('/IMS/admin/puntos', true);
  await userEvent.type(screen.getByLabelText('Puntos'), '-5');
  await userEvent.type(screen.getByLabelText('Motivo'), 'Corrección');
  await userEvent.click(screen.getByRole('button', { name: 'Registrar ajuste' }));
  expect(screen.getByRole('alert')).toHaveTextContent('elígelo de la lista');
  expect(post).not.toHaveBeenCalled();
  await elegirAna();
  expect(get).toHaveBeenCalledWith(expect.stringContaining('buscar=ana'), { auth: true });
  expect(screen.getByText('Tiene 40 puntos')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Registrar ajuste' }));
  expect(await screen.findByText('Ajuste registrado para Ana Soto.')).toBeInTheDocument();
  expect(post).toHaveBeenCalledWith('/ims/admin/puntos', { partner_id: 9, puntos: -5, motivo: 'Corrección', clave: expect.any(String) }, { auth: true });
});

it('muestra al inspector su historial y su bandeja', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [{ informe_id: 1, resultado: 'Aprobado', nombre: 'Las tunas', zona: 'Pueblo Libre', fecha: '2026-12-01T10:00:00Z' }] });
  abrir('/IMS/inspector/historial', false);
  expect(await screen.findByText('Las tunas')).toBeInTheDocument();
  expect(await screen.findByText('Aprobado')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Propiedades pendientes' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Puntos' })).not.toBeInTheDocument();
});

it('permite retirar un comentario reportado desde administración', async () => {
  const get = vi.spyOn(api, 'get').mockResolvedValueOnce({
    items: [{ reporte_id: 4, propiedad_id: 7, comentario: 'Texto reportado', motivo: 'Incumple reglas' }],
  }).mockResolvedValue({ items: [] });
  const resolver = vi.spyOn(api, 'put').mockResolvedValue(null);
  abrir('/IMS/admin/reportes', true);
  await userEvent.click(await screen.findByRole('button', { name: 'Retirar comentario' }));
  expect(await screen.findByText('Comentario retirado.')).toBeInTheDocument();
  expect(resolver).toHaveBeenCalledWith('/participacion/reportes/4', { retirar: true }, { auth: true });
  expect(get).toHaveBeenCalledTimes(2);
});

it('repetir a propósito el mismo ajuste usa otra clave', async () => {
  vi.spyOn(api, 'get').mockImplementation(async ruta => ({ items: ruta.startsWith('/ims/admin/partners') ? [ana] : [] }));
  const post = vi.spyOn(api, 'post').mockResolvedValue({ ajuste_id: 1 });
  abrir('/IMS/admin/puntos', true);
  for (let vez = 1; vez <= 2; vez++) {
    await elegirAna();
    await userEvent.type(screen.getByLabelText('Puntos'), '10');
    await userEvent.type(screen.getByLabelText('Motivo'), 'Campaña');
    // tras el primero, el mismo boton dice un momento que quedo registrado
    await userEvent.click(screen.getByRole('button', { name: vez === 1 ? 'Registrar ajuste' : /^Registra/ }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(vez));
    await screen.findByLabelText('Partner');
  }
  expect(post.mock.calls[0][1].clave).not.toBe(post.mock.calls[1][1].clave);
});

it('acredita una recarga solo con la referencia del pago', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [
    { recarga_id: 3, partner_id: 9, nombre: 'Ana', monto_soles: '15.00', puntos_obtenidos: 30, estado: 'Pendiente', fecha_recarga: '2026-12-01T10:00:00Z' },
    { recarga_id: 2, partner_id: 9, nombre: 'Ana', monto_soles: '5.00', puntos_obtenidos: 10, estado: 'Rechazada', fecha_recarga: '2026-12-01T10:00:00Z' },
  ] });
  const put = vi.spyOn(api, 'put').mockResolvedValue({});
  abrir('/IMS/admin/recargas', true);
  await userEvent.click(await screen.findByRole('button', { name: 'Acreditar' }));
  expect(screen.getByText('Por confirmar', { selector: '.ims-estado' })).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('referencia del pago');
  expect(put).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText('Referencia del pago'), 'OP-1');
  await userEvent.click(screen.getByRole('button', { name: 'Acreditar' }));
  expect(await screen.findByText('Recarga acreditada.')).toBeInTheDocument();
  expect(put).toHaveBeenCalledWith('/ims/admin/recargas/3', { estado: 'Acreditada', referencia: 'OP-1' }, { auth: true });
});

it('filtra reclamaciones, abre una y registra la actuación', async () => {
  const fila = { solicitud: 'abc', numero: 'UST-abc', fecha: '2026-12-01T10:00:00Z', estado: 'Recibida' };
  const get = vi.spyOn(api, 'get').mockImplementation(async ruta => ruta.endsWith('/abc')
    ? { reclamacion: { ...fila, datos: { nombre: 'Rosa', asunto: 'Cobro' } }, actuaciones: [{ actuacion_id: 1, estado_anterior: 'Recibida', estado_nuevo: 'Recibida', nota: 'Se llamó', fecha: fila.fecha, administrador: 'Ada' }] }
    : { items: [{ ...fila, categoria: 'Queja', nombre: 'Rosa', asunto: 'Cobro' }] });
  const post = vi.spyOn(api, 'post').mockResolvedValue({});
  abrir('/IMS/admin/reclamaciones', true);
  await userEvent.type(await screen.findByLabelText('Buscar'), 'rosa');
  await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Recibida');
  await userEvent.click(screen.getByRole('button', { name: 'Filtrar' }));
  await waitFor(() => expect(get).toHaveBeenCalledWith(expect.stringMatching(/buscar=rosa.*estado=Recibida/), { auth: true }));
  await userEvent.click(await screen.findByRole('button', { name: 'Abrir UST-abc' }));
  expect(await screen.findByText('Se llamó')).toBeInTheDocument();
  await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Respondida');
  await userEvent.type(screen.getByLabelText('Qué se hizo'), 'Respuesta enviada');
  await userEvent.click(screen.getByRole('button', { name: 'Registrar actuación' }));
  expect(await screen.findByText('Actuación registrada.')).toBeInTheDocument();
  expect(post).toHaveBeenCalledWith('/ims/admin/reclamaciones/abc/actuaciones', { estado: 'Respondida', nota: 'Respuesta enviada' }, { auth: true });
});

it('la auditoría cuenta cada cambio con palabras', async () => {
  const cambio = { fecha: '2026-12-01T10:00:00Z', actor: 'Ada', recurso: 'usuario', recurso_id: '7' };
  vi.spyOn(api, 'get').mockResolvedValue({ items: [
    { ...cambio, auditoria_id: 1, accion: 'usuario.cambiar_rol', detalle: { antes: 1, despues: 2 } },
    { ...cambio, auditoria_id: 2, accion: 'algo.nuevo', detalle: { retirado: true } },
  ] });
  abrir('/IMS/admin/auditoria', true);
  expect(await screen.findByText('Cambió un rol')).toBeInTheDocument();
  expect(screen.getByText('antes: usuario · después: partner')).toBeInTheDocument();
  expect(screen.getByText('algo.nuevo')).toBeInTheDocument();
  expect(screen.getByText('retirado: sí')).toBeInTheDocument();
});

it('los listados nombran a las personas, no sus números de cuenta', async () => {
  const listas = {
    partners: [ana],
    anuncios: [{ promocion_id: 1, cuarto: 'Cuarto azul', partner: 'Ana Soto', nombre_plan: 'Semana', fecha_inicio: '2026-12-01', fecha_fin: '2026-12-08', estado: 'Activa' }],
    puntos: [{ ajuste_id: 1, partner_id: 9, partner: 'Ana Soto', puntos: -5, motivo: 'Corrección', administrador: 'Ada', fecha: '2026-12-01T10:00:00Z' }],
  };
  const get = vi.spyOn(api, 'get').mockImplementation(async ruta => ({ items: listas[ruta.match(/admin\/(\w+)/)[1]] }));
  abrir('/IMS/admin/partners', true);
  expect(await screen.findByText('ana@example.org')).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText('Buscar'), 'soto');
  await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
  await waitFor(() => expect(get).toHaveBeenCalledWith(expect.stringContaining('buscar=soto'), { auth: true }));
  await userEvent.click(screen.getByRole('link', { name: 'Anuncios' }));
  const anuncio = (await screen.findByText('Cuarto azul')).closest('tr');
  expect(within(anuncio).getByText('Ana Soto')).toBeInTheDocument();
  expect(within(anuncio).getByRole('cell', { name: /^8 dic\.? 2026$/ })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: 'Puntos' }));
  expect(await screen.findByText('−5 puntos')).toBeInTheDocument();
});
