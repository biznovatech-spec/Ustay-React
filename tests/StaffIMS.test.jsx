import { it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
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

it('envía un ajuste de puntos con motivo', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [] });
  const post = vi.spyOn(api, 'post').mockResolvedValue({ ajuste_id: 1 });
  abrir('/IMS/admin/puntos', true);
  await userEvent.type(screen.getByLabelText('ID del partner'), '9');
  await userEvent.type(screen.getByLabelText('Puntos'), '-5');
  await userEvent.type(screen.getByLabelText('Motivo'), 'Corrección');
  await userEvent.click(screen.getByRole('button', { name: 'Registrar ajuste' }));
  expect(await screen.findByText('Ajuste registrado.')).toBeInTheDocument();
  expect(post).toHaveBeenCalledWith('/ims/admin/puntos', { partner_id: 9, puntos: -5, motivo: 'Corrección', clave: expect.any(String) }, { auth: true });
});

it('muestra al inspector su historial y su bandeja', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [{ informe_id: 1, resultado: 'Aprobado' }] });
  abrir('/IMS/inspector/historial', false);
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
  vi.spyOn(api, 'get').mockResolvedValue({ items: [] });
  const post = vi.spyOn(api, 'post').mockResolvedValue({ ajuste_id: 1 });
  abrir('/IMS/admin/puntos', true);
  for (let vez = 1; vez <= 2; vez++) {
    await userEvent.type(screen.getByLabelText('ID del partner'), '9');
    await userEvent.type(screen.getByLabelText('Puntos'), '10');
    await userEvent.type(screen.getByLabelText('Motivo'), 'Campaña');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar ajuste' }));
    await waitFor(() => expect(post).toHaveBeenCalledTimes(vez));
    await screen.findByText('Ajuste registrado.');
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

it('la auditoría muestra el detalle en texto', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ items: [{ auditoria_id: 1, fecha: '2026-12-01T10:00:00Z', actor: 'Ada', accion: 'rol.cambiar', recurso: 'usuario', recurso_id: '7', detalle: { anterior: 1, nuevo: 2 } }] });
  abrir('/IMS/admin/auditoria', true);
  expect(await screen.findByText('anterior: 1 · nuevo: 2')).toBeInTheDocument();
});
