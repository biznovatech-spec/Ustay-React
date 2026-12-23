import { it, expect, vi, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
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
  expect(post).toHaveBeenCalledWith('/ims/admin/puntos', { partner_id: 9, puntos: -5, motivo: 'Corrección' }, { auth: true });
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
