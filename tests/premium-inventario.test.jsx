import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PremiumContent from '@/presentation/partner/content/PremiumContent';
import { articuloDe, condicion, diferencias, envioDe, filaDe } from '@/presentation/partner/components/premium/comparacion';
import { api } from '@/infrastructure/http';

vi.mock('@/infrastructure/http', async (original) => ({ ...(await original()), api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() } }));

const A = '11111111-1111-4111-8111-111111111111', B = '22222222-2222-4222-8222-222222222222', C = '33333333-3333-4333-8333-333333333333';
const articulo = (linea, nombre, partes, mas) => {
  const todas = { bueno: 0, desgaste: 0, danado: 0, ...partes };
  const con = Object.keys(todas).filter((e) => todas[e] > 0);
  return { linea, nombre, ...todas, cantidad: todas.bueno + todas.desgaste + todas.danado, estado: con.length === 1 ? con[0] : null, nota: null, fotos: [], ...mas };
};
const version = (datos) => ({ inventario_id: 1, version: 1, fecha: '2026-11-01', motivo: null, revision: 1, creado_en: '2026-12-24T15:00:00Z', confirmado_en: null, autor: null, articulos: [], ...datos });
const confirmada = { confirmado_en: '2026-12-24T15:00:00Z', autor: 'Lucía Prueba' };
const entrega = version({ ...confirmada, articulos: [articulo(A, 'Silla', { bueno: 2 }), articulo(B, 'Cama', { desgaste: 1 }, { nota: 'Rayón', fotos: [7] })] });
const devuelta = (linea, nombre, partes, entregado, mas) => {
  const a = articulo(linea, nombre, partes, mas);
  return { ...a, adicional: !entregado, falta: entregado ? entregado.cantidad - a.cantidad : 0, entregado };
};
const silla = { cantidad: 2, estado: 'bueno', nota: null, fotos: [] }, cama = { cantidad: 1, estado: 'desgaste', nota: 'Rayón', fotos: [7] };
const devolucion = version({ ...confirmada, inventario_id: 2, fecha: '2026-12-24', entrega_version: 1, desactualizada: false, articulos: [
  devuelta(A, 'Silla', { danado: 1 }, silla, { nota: 'Pata rota' }), devuelta(B, 'Cama', { desgaste: 1 }, cama), devuelta(C, 'Ventilador', { bueno: 1 }, null)] });
const alquiler = {
  alquiler_id: 3, inquilino_id: 8, inquilino: 'Carlos Prueba', cuarto: 'Vista', propiedad: 'Casa Sol', inicio: '2026-11-01', fin: '2027-10-31', fin_pactado: '2027-10-31',
  importe: '375.00', moneda: 'PEN', dia_pago: 1, garantia: '300.00', garantia_devuelta: null, estado: 'vigente', vencido: '0.00', inventario: { camas: 1 }, choques: [],
};
let plan, inventario, casa;
const INV = '/premium/alquileres/3/inventario';
const abrir = () => render(<MemoryRouter initialEntries={['/IMS/premium/alquileres/3']}><Routes><Route path="/IMS/premium/*" element={<PremiumContent />} /></Routes></MemoryRouter>);
const seccion = async () => within((await screen.findByRole('heading', { name: 'Inventario' })).closest('section'));
const boton = (dentro, name) => dentro.findByRole('button', { name });

beforeEach(() => {
  vi.resetAllMocks();
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  URL.createObjectURL = vi.fn(() => 'blob:foto');
  URL.revokeObjectURL = vi.fn();
  plan = { nombre: 'Partner Premium', precio: '24.90', moneda: 'PEN', estado: 'activo', activo: true, desde: '2026-12-01', hasta: '2027-12-31', prueba_disponible: false, historial: [] };
  casa = alquiler;
  inventario = { entregas: [], devoluciones: [], reparaciones: [] };
  api.get.mockImplementation(async (ruta) => {
    if (ruta === '/premium/plan') return plan;
    if (ruta === '/premium/alquileres/3') return { alquiler: casa, mensualidades: [] };
    if (ruta === INV) return inventario;
    if (ruta.startsWith('/premium/inventario/fotos/')) return new Blob(['x']);
    throw new Error('sin respuesta para ' + ruta);
  });
});

describe('las cuentas de una fila', () => {
  it('reparte las unidades y dice cuántas faltan', () => {
    const fila = { ...filaDe(devolucion.articulos[0]), bueno: '1', danado: '1' };
    expect(fila.repartida).toBe(true);
    expect(articuloDe(fila)).toMatchObject({ cantidad: 2, falta: 0, estado: null });
    expect(condicion(articuloDe(fila))).toBe('1 en buen estado, 1 con daño');
    expect(envioDe('devolucion', articuloDe({ ...fila, bueno: '0' }))).toEqual({ linea: A, nombre: 'Silla', cantidad: 1, bueno: 0, desgaste: 0, danado: 1, nota: 'Pata rota' });
    expect(articuloDe({ ...filaDe(devolucion.articulos[1]), estado: '' })).toMatchObject({ cantidad: 0, falta: 1, estado: null });
    expect(envioDe('entrega', articuloDe(filaDe(entrega.articulos[0])))).toEqual({ linea: A, nombre: 'Silla', cantidad: 2, estado: 'bueno', nota: '' });
  });

  it('si la entrega baja a una unidad, lo que ya se anotó no se convierte en «No volvió»', () => {
    const fila = filaDe(devuelta(A, 'Silla', { bueno: 1, danado: 1 }, { cantidad: 1, estado: 'bueno' }));
    expect([fila.repartida, condicion(articuloDe(fila))]).toEqual([true, '1 en buen estado, 1 con daño']);
    expect(filaDe(devuelta(C, 'Vaso', { bueno: 3 }, null)).repartida).toBe(false);
    expect(filaDe(entrega.articulos[0]).repartida).toBe(false);
  });

  it('un daño o un desgaste que ya estaba no cuenta como nuevo', () => {
    const textos = (a) => diferencias(a).map(([, texto]) => texto);
    expect(devolucion.articulos.map(textos)).toEqual([['Falta 1', '1 con daño'], [], ['Adicional']]);
    expect(textos(devuelta(A, 'Mesa', { danado: 1 }, { cantidad: 1, estado: 'danado' }))).toEqual([]);
    expect(textos(devuelta(A, 'Mesa', { desgaste: 1 }, { cantidad: 1, estado: 'bueno' }))).toEqual(['1 con desgaste']);
  });
});

describe('Inventario del alquiler', () => {
  it('sin entrega avisa que falta la referencia y no ofrece la devolución', async () => {
    abrir();
    const s = await seccion();
    expect(await s.findByText(/Falta la entrega, que es la referencia/)).toBeVisible();
    expect(s.getByRole('button', { name: 'Registrar entrega' })).toBeEnabled();
    expect(s.queryByRole('button', { name: 'Registrar devolución' })).not.toBeInTheDocument();
  });

  it('registra la entrega: abre el borrador, muestra el resumen y confirma una sola vez aunque se reintente', async () => {
    abrir();
    const s = await seccion();
    api.post.mockImplementationOnce(async () => { inventario = { ...inventario, entregas: [version({ articulos: [articulo(A, 'Cama', { bueno: 1 })] })] }; return {}; });
    await userEvent.click(await boton(s, 'Registrar entrega'));
    expect(await s.findByLabelText('Artículo')).toHaveValue('Cama');
    expect(s.getByLabelText(/Día de la entrega/)).toHaveValue('2026-11-01');
    await userEvent.click(s.getByRole('button', { name: 'Agregar artículo' }));
    await userEvent.type(s.getAllByLabelText('Artículo')[1], 'Llave');
    await userEvent.selectOptions(s.getAllByLabelText('Estado')[0], 'desgaste');
    await userEvent.type(s.getAllByLabelText('Observaciones (opcional)')[0], 'Rayón');
    api.put.mockResolvedValue({ revision: 2 });
    await userEvent.click(s.getByRole('button', { name: 'Revisar y confirmar' }));
    expect(await s.findByRole('heading', { name: 'Revisa la entrega antes de confirmarla' })).toBeVisible();
    const [ruta, enviado] = api.put.mock.calls[0];
    expect(ruta).toBe(INV + '/entrega');
    expect(enviado).toMatchObject({ revision: 1, fecha: '2026-11-01', articulos: [{ linea: A, nombre: 'Cama', cantidad: 1, estado: 'desgaste', nota: 'Rayón' }, { nombre: 'Llave', cantidad: 1, estado: 'bueno', nota: '' }] });
    expect(within(s.getByRole('table')).getByText('Con desgaste')).toBeVisible();

    api.post.mockRejectedValueOnce(new Error('Sin conexión')).mockImplementationOnce(async () => { inventario = { ...inventario, entregas: [entrega] }; return {}; });
    await userEvent.click(s.getByRole('button', { name: 'Confirmar entrega' }));
    expect(await s.findByRole('alert')).toHaveTextContent('Sin conexión');
    await userEvent.click(s.getByRole('button', { name: 'Confirmar entrega' }));
    expect(await s.findByText('Entrega confirmada.')).toBeVisible();
    const [, uno, dos] = api.post.mock.calls;
    expect(uno[0]).toBe(INV + '/entrega/confirmar');
    expect(uno[1]).toEqual({ revision: 2, clave: expect.any(String) });
    expect(dos[1].clave).toBe(uno[1].clave);
    expect(s.getByText(/Entregado el 1 nov.* 2026 · registrado el 24 dic.* por Lucía Prueba · 2 artículos/)).toBeVisible();
    expect(s.getByRole('button', { name: 'Registrar devolución' })).toBeEnabled();
  });

  it('en la devolución reparte las unidades y conserva el borrador si una foto no sube', async () => {
    inventario = { entregas: [entrega], reparaciones: [], devoluciones: [version({ inventario_id: 2, fecha: '2026-12-24', entrega_version: 1, articulos: [
      devuelta(A, 'Silla', { bueno: 2 }, silla), devuelta(B, 'Cama', { desgaste: 1 }, cama)] })] };
    abrir();
    const s = await seccion();
    await userEvent.click(await boton(s, 'Continuar'));
    await userEvent.clear(await s.findByLabelText('En buen estado'));
    await userEvent.type(s.getByLabelText('En buen estado'), '0');
    await userEvent.clear(s.getByLabelText('Con daño'));
    await userEvent.type(s.getByLabelText('Con daño'), '1');
    expect(s.getByText(/Devuelto 1 de 2/)).toHaveTextContent('Falta 1');
    await userEvent.selectOptions(s.getByLabelText('Cómo volvió'), 'No volvió');

    const foto = new File(['x'], 'pata.jpg', { type: 'image/jpeg' });
    api.post.mockRejectedValueOnce(new Error('Sin conexión')).mockResolvedValueOnce({ foto_id: 9 });
    await userEvent.upload(s.getByLabelText('Agregar foto de Silla'), foto);
    expect(await s.findByText('No se subió. Sin conexión')).toBeVisible();
    expect(s.getByRole('button', { name: 'Revisar y confirmar' })).toBeDisabled();
    expect(s.getByLabelText('Con daño')).toHaveValue(1);
    await userEvent.click(s.getByRole('button', { name: 'Reintentar' }));
    expect(await s.findByRole('button', { name: 'Foto 1 de Silla' })).toBeVisible();
    const [una, otra] = api.post.mock.calls;
    expect(una[0]).toMatch(new RegExp(`^${INV}/devolucion/articulos/${A}/fotos\\?clave=[0-9a-f-]{36}$`));
    expect(otra).toEqual(una);
    expect(api.put).not.toHaveBeenCalled();

    api.put.mockResolvedValue({ revision: 2 });
    await userEvent.click(s.getByRole('button', { name: 'Guardar borrador' }));
    expect(await s.findByText('Borrador guardado. Puedes seguir cuando quieras.')).toBeVisible();
    expect(api.put.mock.calls[0][1].articulos).toEqual([
      { linea: A, nombre: 'Silla', cantidad: 1, bueno: 0, desgaste: 0, danado: 1, nota: '' }, { linea: B, nombre: 'Cama', cantidad: 0, bueno: 0, desgaste: 0, danado: 0, nota: '' }]);
  });

  it('una foto en un artículo nuevo guarda antes el borrador', async () => {
    inventario = { ...inventario, entregas: [version()] };
    abrir();
    const s = await seccion();
    await userEvent.click(await boton(s, 'Continuar'));
    await userEvent.click(await boton(s, 'Agregar artículo'));
    await userEvent.type(s.getByLabelText('Artículo'), 'Llave');
    const pasos = [];
    api.put.mockImplementation(async () => { pasos.push('guardar'); return { revision: 2 }; });
    api.post.mockImplementation(async () => { pasos.push('foto'); return { foto_id: pasos.length }; });
    await userEvent.upload(s.getByLabelText('Agregar foto de Llave'), [new File(['x'], 'a.jpg', { type: 'image/jpeg' }), new File(['y'], 'b.png', { type: 'image/png' })]);
    expect(await s.findByRole('button', { name: 'Foto 2 de Llave' })).toBeVisible();
    expect(pasos).toEqual(['guardar', 'foto', 'foto']);
    await userEvent.click(s.getByRole('button', { name: 'Quitar foto 1 de Llave' }));
    await waitFor(() => expect(s.queryByRole('button', { name: 'Foto 2 de Llave' })).not.toBeInTheDocument());
    expect(api.delete).toHaveBeenCalledWith('/premium/inventario/fotos/2', { auth: true });
  });

  it('compara la devolución, abre las fotos y crea una reparación con lo que ya se sabe', async () => {
    inventario = { entregas: [entrega], devoluciones: [devolucion], reparaciones: [] };
    abrir();
    const s = await seccion();
    const fila = (await s.findByText('Silla')).closest('tr');
    expect(within(fila).getAllByRole('cell').map((c) => c.textContent).slice(0, 4)).toEqual(['Silla', '2 en buen estado', '1 con dañoPata rota', 'Falta 11 con daño']);
    expect(within(s.getByText('Cama').closest('tr')).getByText('Sin novedad')).toBeVisible();
    expect(within(s.getByText('Cama').closest('tr')).queryByRole('button', { name: /reparación/ })).not.toBeInTheDocument();
    await userEvent.click(s.getByRole('button', { name: 'Foto 1 de Cama' }));
    expect(await screen.findByRole('dialog', { name: 'Foto 1 de Cama' })).toBeVisible();

    await userEvent.click(s.getByRole('button', { name: 'Crear reparación por el daño de Silla' }));
    expect(s.getByLabelText('Qué pasa')).toHaveValue('Reparar: Silla');
    expect(s.getByLabelText('Detalle (opcional)').value).toMatch(/^Devolución del 24 dic.* 2026: 1 con daño\. Pata rota$/);
    expect(s.getByText('Vista · Casa Sol')).toBeVisible();
    await userEvent.selectOptions(s.getByLabelText('Prioridad'), 'alta');
    api.post.mockImplementationOnce(async () => { inventario = { ...inventario, reparaciones: [{
      incidencia_id: 12, cuarto_id: 1, cuarto: 'Vista', propiedad: 'Casa Sol', titulo: 'Reparar: Silla', detalle: null, prioridad: 'alta', estado: 'abierta', solucion: null,
      costo: null, moneda: 'PEN', creada_en: '2026-12-24T15:00:00Z', resuelta_en: null, alquiler_id: 3, linea: A, motivo: 'danado', inquilino: 'Carlos Prueba' }] }; return { incidencia_id: 12 }; });
    await userEvent.click(s.getByRole('button', { name: 'Guardar reparación' }));
    expect(await s.findByRole('link', { name: 'Ver reparación' })).toHaveAttribute('href', '#reparacion-12');
    const [ruta, datos] = api.post.mock.calls[0];
    expect(ruta).toBe('/premium/incidencias');
    expect(datos).toMatchObject({ prioridad: 'alta', devolucion: { alquiler_id: 3, linea: A, motivo: 'danado' }, clave: expect.any(String) });
    expect(datos).not.toHaveProperty('cuarto_id');
    // el faltante de la misma fila sigue pendiente de decidir
    expect(s.getByRole('button', { name: 'Crear reparación por lo que falta de Silla' })).toBeVisible();
    expect(s.queryByRole('button', { name: 'Crear reparación por el daño de Silla' })).not.toBeInTheDocument();
  });

  it('rectificar pide el motivo y deja ver la versión anterior', async () => {
    const segunda = version({ ...confirmada, inventario_id: 5, version: 2, motivo: 'Eran tres', articulos: [articulo(A, 'Silla', { bueno: 3 })] });
    inventario = { entregas: [segunda, entrega], devoluciones: [{ ...devolucion, desactualizada: true }], reparaciones: [] };
    abrir();
    const s = await seccion();
    expect(await s.findByText(/Se comparó con la versión 1 de la entrega/)).toBeVisible();
    await userEvent.click(s.getAllByRole('button', { name: 'Ver artículos' })[0]);
    expect(s.getByText('Rectificación: Eran tres')).toBeVisible();
    await userEvent.click(s.getByRole('button', { name: 'Versión 1' }));
    expect(within(s.getByRole('table', { name: 'Artículos entregados' })).getByText('Cama')).toBeVisible();
    await userEvent.click(s.getAllByRole('button', { name: 'Rectificar' })[0]);
    await userEvent.type(s.getByLabelText(/Por qué la rectificas/), 'Faltó el espejo');
    api.post.mockResolvedValue({});
    await userEvent.click(s.getByRole('button', { name: 'Empezar rectificación' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith(INV + '/entrega', { tipo: 'entrega', motivo: 'Faltó el espejo', clave: expect.any(String) }, { auth: true }));
  });

  it('descartar pregunta antes, y con el plan vencido o el alquiler anulado solo se consulta', async () => {
    inventario = { entregas: [entrega], devoluciones: [version({ inventario_id: 2, articulos: [] })], reparaciones: [] };
    const { unmount } = abrir();
    const s = await seccion();
    await userEvent.click(await boton(s, 'Descartar borrador'));
    expect(api.delete).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Descartar' }));
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith(INV + '/devolucion', { auth: true }));
    unmount();
    inventario = { entregas: [entrega], devoluciones: [devolucion], reparaciones: [] };
    for (const [cambioPlan, estado] of [[{ activo: false, estado: 'vencido' }, 'vigente'], [{}, 'anulado']]) {
      plan = { ...plan, activo: true, estado: 'activo', ...cambioPlan };
      casa = { ...alquiler, estado };
      const vista = abrir();
      const solo = await seccion();
      expect(await solo.findByText('Falta 1')).toBeVisible();
      expect(solo.getByRole('button', { name: 'Foto 1 de Cama' })).toBeEnabled();
      for (const nombre of [/^Registrar/, /^Rectificar/, /^Continuar/, /reparación/, /^Descartar/]) expect(solo.queryByRole('button', { name: nombre })).not.toBeInTheDocument();
      vista.unmount();
    }
  });
});
