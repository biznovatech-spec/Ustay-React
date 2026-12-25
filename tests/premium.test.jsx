import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PremiumContent from '@/presentation/partner/content/PremiumContent';
import PremiumAdmin from '@/presentation/components/supervision/Premium';
import { finDe } from '@/presentation/partner/components/premium/NuevoAlquiler';
import { api } from '@/infrastructure/http';

vi.mock('@/infrastructure/http', async (original) => ({ ...(await original()), api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }));

const plan = (datos) => ({ nombre: 'Partner Premium', precio: '24.90', moneda: 'PEN', estado: 'prueba', activo: true, desde: '2026-12-01', hasta: '2026-12-31', prueba_disponible: false, historial: [], ...datos });
const pagina = (items) => ({ items, paginacion: { pagina: 1, porPagina: 20, total: items.length, totalPaginas: 1 } });
const cuota = (datos) => ({ cuota_id: 5, desde: '2026-11-01', hasta: '2026-11-30', vence: '2026-11-01', importe: '375.00', abonado: '0.00', saldo: '375.00', estado: 'vencida', abonos: [], ...datos });
const alquiler = (datos) => ({
  alquiler_id: 3, inquilino_id: 8, inquilino: 'Carlos Prueba', cuarto: 'Vista', propiedad: 'Casa Sol', inicio: '2026-11-01', fin: '2027-10-31', fin_pactado: '2027-10-31',
  importe: '375.00', moneda: 'PEN', dia_pago: 1, garantia: '300.00', garantia_devuelta: null, estado: 'vigente', vencido: '375.00', inventario: { camas: 1 }, choques: [], ...datos,
});
let rutas;
const abrir = (ruta = '/IMS/premium') => render(<MemoryRouter initialEntries={[ruta]}><Routes><Route path="/IMS/premium/*" element={<PremiumContent />} /></Routes></MemoryRouter>);

beforeEach(() => {
  vi.resetAllMocks();
  rutas = { '/premium/plan': plan(), '/premium/alquileres/3/inventario': { entregas: [], devoluciones: [], reparaciones: [] } };
  api.get.mockImplementation(async (ruta) => {
    const dato = rutas[ruta.split('?')[0]];
    if (!dato) throw new Error('sin respuesta para ' + ruta);
    return dato;
  });
});

describe('Partner Premium', () => {
  it('sin plan ofrece el mes gratis y dice cuánto cuesta después', async () => {
    rutas['/premium/plan'] = plan({ estado: 'sin_plan', activo: false, prueba_disponible: true });
    abrir();
    expect(await screen.findByText(/El primer mes es gratis.*24[.,]90/)).toBeVisible();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Empezar mi mes gratis' }));
    expect(api.post).toHaveBeenCalledWith('/premium/plan/prueba', {}, { auth: true });
  });

  it('vencido deja consultar, pero no ofrece cambios', async () => {
    rutas['/premium/plan'] = plan({ estado: 'vencido', activo: false });
    rutas['/premium/alquileres/3'] = { alquiler: alquiler(), mensualidades: [cuota()] };
    abrir('/IMS/premium/alquileres/3');
    expect(await screen.findByRole('heading', { name: 'Carlos Prueba' })).toBeVisible();
    expect(screen.getByText(/Tu plan terminó el/)).toBeVisible();
    for (const nombre of ['Anotar pago', 'Renovar', 'Cerrar alquiler', 'Cambiar importe']) expect(screen.queryByRole('button', { name: nombre })).not.toBeInTheDocument();
  });

  it('anota un pago y reintenta con la misma clave si falló', async () => {
    rutas['/premium/alquileres/3'] = { alquiler: alquiler(), mensualidades: [cuota()] };
    api.post.mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValueOnce({ abono_id: 9 });
    abrir('/IMS/premium/alquileres/3');
    await userEvent.click(await screen.findByRole('button', { name: 'Anotar pago' }));
    const monto = screen.getByLabelText('Cuánto te pagó');
    expect(monto).toHaveValue('375.00');
    await userEvent.clear(monto);
    await userEvent.type(monto, '100.50');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar pago' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar pago' }));
    expect(await screen.findByText('Pago anotado.')).toBeVisible();
    const [uno, dos] = api.post.mock.calls;
    expect(uno[0]).toBe('/premium/mensualidades/5/abonos');
    expect(uno[1]).toMatchObject({ importe: '100.50', medio: 'yape' });
    expect(dos[1].clave).toBe(uno[1].clave);
  });

  it('avisa si las fechas chocan con una reserva aceptada', async () => {
    rutas['/premium/alquileres/3'] = { alquiler: alquiler({ choques: [{ reserva_id: 1, estudiante: 'Ana', inicio: '2027-01-01' }] }), mensualidades: [] };
    abrir('/IMS/premium/alquileres/3');
    expect(await screen.findByText(/coinciden con la reserva que aceptaste a Ana/)).toBeVisible();
  });

  it('registra al inquilino y su alquiler en un solo paso', async () => {
    rutas['/premium/cuartos'] = pagina([{ cuarto_id: 1, nombre: 'Vista', propiedad: 'Casa Sol', precio: '375.00', moneda: 'PEN' }]);
    rutas['/premium/inquilinos'] = pagina([]);
    rutas['/premium/reservas'] = { reservas: [] };
    rutas['/premium/alquileres/3'] = { alquiler: alquiler(), mensualidades: [] };
    api.post.mockResolvedValue({ alquiler_id: 3 });
    abrir('/IMS/premium/alquileres/nuevo');
    await userEvent.type(await screen.findByLabelText('Nombre'), 'Carlos Prueba');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar alquiler' }));
    expect(await screen.findByRole('heading', { name: 'Carlos Prueba' })).toBeVisible();
    expect(api.post.mock.calls[0][1]).toMatchObject({ cuarto_id: 1, importe: '375.00', moneda: 'PEN', inquilino: { nombre: 'Carlos Prueba' } });
  });

  it('calcula el último día sin saltarse los meses cortos', () => {
    expect(finDe('2026-10-05', 12)).toBe('2027-10-04');
    expect(finDe('2026-08-31', 6)).toBe('2027-02-27');
    expect(finDe('2027-01-01', 1)).toBe('2027-01-31');
  });
});

it('administración confirma antes de activar un plan', async () => {
  rutas['/premium/admin/partners'] = pagina([{ partner_id: 4, nombre: 'Rosa', correo: 'rosa@prueba.test', estado: 'vencido', activo: false, hasta: '2026-12-01' }]);
  api.post.mockResolvedValue({});
  render(<MemoryRouter><PremiumAdmin /></MemoryRouter>);
  await userEvent.selectOptions(await screen.findByLabelText('Meses para Rosa'), '3');
  await userEvent.click(screen.getByRole('button', { name: 'Activar' }));
  expect(api.post).not.toHaveBeenCalled();
  await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Activar' }));
  await waitFor(() => expect(api.post).toHaveBeenCalledWith('/premium/admin/partners/4/activar', expect.objectContaining({ meses: 3, clave: expect.any(String) }), { auth: true }));
  expect(await screen.findByText('Plan activado para Rosa.')).toBeVisible();
});
