import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import StaffIMS from '@/presentation/components/StaffIMS';
import { Propietario } from '@/presentation/components/room/room-detail/secciones';
import { anotarContacto } from '@/infrastructure/services/crecimiento.service';
import { abrirConversacion } from '@/infrastructure/services/chat.service';
import { api } from '@/infrastructure/http';

vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => ({ user: { nombre: 'Ada', rol_id: 3 } }) }));
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => ({ abierto: false }) }));
vi.mock('@/infrastructure/services/geo.service', () => ({
  universidades: vi.fn().mockResolvedValue({ universidades: [
    { universidad_id: 1, nombre: 'Universidad Uno', sigla: 'UNO', sedes: [{ sede_id: 10, nombre: 'Centro' }, { sede_id: 11, nombre: 'Norte' }] },
    { universidad_id: 2, nombre: 'Universidad Dos', sigla: 'DOS', sedes: [{ sede_id: 20, nombre: 'Sur' }] },
  ] }),
}));

const rango = { desde: '2026-11-25', hasta: '2026-12-24', zona: 'America/Lima' };
const etapa = (nombre, unicos, eventos, extra) => ({ etapa: nombre, unicos, eventos, sin_fecha: 0, registrado_desde: null, ...extra });
const recorrido = {
  rango, atribucion: 'ninguna',
  actividad: [
    etapa('vista', 8, null, { sin_fecha: 5, registrado_desde: '2026-12-20' }), etapa('mensaje', 4, 9),
    etapa('solicitud', 3, 3), etapa('aceptada', 2, 2), etapa('confirmada', 1, 1),
  ],
  cohorte: { ventana_dias: 30, completa: false, etapas: [
    { etapa: 'vista', unicos: 8, porcentaje: 100 }, { etapa: 'mensaje', unicos: 4, porcentaje: 50 },
    { etapa: 'solicitud', unicos: 3, porcentaje: 37.5 }, { etapa: 'aceptada', unicos: 2, porcentaje: 25 },
    { etapa: 'confirmada', unicos: 1, porcentaje: 12.5 },
  ] },
};
const demanda = { creadas: 6, abiertas: 5, con_oferta: 2, sin_oferta: 4, ofertas: 3 };
const sedes = {
  rango, inventario_al: '2026-12-24T17:00:00Z',
  sedes: [{ sede_id: 10, sede: 'Centro', universidad_id: 1, universidad: 'Universidad Uno', sigla: 'UNO', cuartos_disponibles: 0, demanda,
    cercania: { solicitudes: 0, aceptadas: 0, confirmadas: 0 } }],
  general: { cuartos_disponibles: 41, cuartos_sin_sede: 7, demanda, reservas: { solicitudes: 3, aceptadas: 2, confirmadas: 1, sin_sede: 1 } },
  paginacion: { pagina: 1, porPagina: 10, total: 1, totalPaginas: 1 },
};
const contactos = {
  rango, atribucion: 'ninguna', primer_mensaje: 4, desde_oferta: { contactos: 0, registrado_desde: '2026-12-20' },
  externos: [
    { canal: 'whatsapp', intentos: 6, estudiantes: 5, registrado_desde: '2026-12-20' },
    { canal: 'correo', intentos: null, estudiantes: null, registrado_desde: '2026-12-20' },
  ],
};

let respuestas;
let get;
const abrir = () => render(<MemoryRouter initialEntries={['/IMS/admin/crecimiento']}><Routes>
  <Route path="/IMS/admin/*" element={<StaffIMS esAdmin />} />
</Routes></MemoryRouter>);
const pedidos = (ruta) => get.mock.calls.map(([url]) => url).filter((url) => url.startsWith('/crecimiento/' + ruta))
  .map((url) => Object.fromEntries(new URLSearchParams(url.split('?')[1])));
const fila = (tabla, nombre) => within(within(tabla).getByRole('rowheader', { name: nombre }).closest('tr')).getAllByRole('cell').map((c) => c.textContent);

beforeEach(() => {
  respuestas = { recorrido, sedes, contactos };
  get = vi.spyOn(api, 'get').mockImplementation(async (url) => {
    const dato = respuestas[url.match(/^\/crecimiento\/(\w+)/)?.[1]];
    if (dato instanceof Error) throw dato;
    return dato ?? {};
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('pantalla Crecimiento', () => {
  it('está en el menú de administración y pide los últimos 30 días con sesión', async () => {
    abrir();
    expect(screen.getByRole('link', { name: 'Crecimiento' })).toHaveAttribute('href', '/IMS/admin/crecimiento');
    await screen.findByRole('table', { name: 'Actividad por paso' });
    const { desde, hasta, ...resto } = pedidos('recorrido')[0];
    expect((Date.parse(hasta) - Date.parse(desde)) / 86400000).toBe(29);
    expect(resto).toEqual({});
    expect(get.mock.calls.every(([url, opciones]) => !url.startsWith('/crecimiento') || opciones.auth)).toBe(true);
  });

  it('separa lo desconocido del cero y avisa desde cuándo hay datos', async () => {
    abrir();
    const actividad = await screen.findByRole('table', { name: 'Actividad por paso' });
    expect(fila(actividad, 'Vio la ficha')).toEqual(['8', 'No se guarda', '5']);
    expect(fila(actividad, 'Escribió por primera vez')).toEqual(['4', '9', '0']);
    expect(screen.getByText(/La fecha de las visitas se registra desde el 20 de diciembre de 2026/)).toBeInTheDocument();
    const origen = await screen.findByRole('table', { name: 'Contactos por origen' });
    expect(fila(origen, 'De ellos, desde una oferta')[0]).toBe('0');
    expect(fila(origen, 'Clic en WhatsApp').slice(0, 2)).toEqual(['6', '5']);
    expect(fila(origen, 'Clic en correo').slice(0, 2)).toEqual(['Sin datos', 'Sin datos']);
  });

  it('los porcentajes solo salen con una cohorte, y dice cuando aún pueden subir', async () => {
    abrir();
    const cohorte = await screen.findByRole('table', { name: 'Avance de quienes vieron una ficha' });
    expect(fila(cohorte, 'Pidió la reserva')).toEqual(['3', '37.5 %']);
    expect(screen.getByText(/Todavía hay visitas con menos de 30 días/)).toBeInTheDocument();
    cleanup();
    respuestas.recorrido = { ...recorrido, cohorte: null, actividad: [etapa('vista', null, null, { registrado_desde: '2026-12-25' }), ...recorrido.actividad.slice(1)] };
    abrir();
    expect(await screen.findByText(/El avance no se puede calcular/)).toBeInTheDocument();
    expect(screen.queryByText(/ %$/)).not.toBeInTheDocument();
  });

  it('señala la sede con demanda y sin cuartos, y cambia el orden', async () => {
    abrir();
    const tabla = await screen.findByRole('table', { name: 'Comparación de sedes' });
    expect(fila(tabla, /UNO · Centro/)).toEqual(['0', '6', '5', '2', '4', '3', '0', '0', '0']);
    expect(within(tabla).getByText('Hay demanda y ningún cuarto')).toBeInTheDocument();
    expect(screen.getByText('7 sin una sede cerca')).toBeInTheDocument();
    expect(pedidos('sedes')[0].orden).toBe('sin_oferta');
    await userEvent.selectOptions(screen.getByLabelText('Ordenar por'), 'disponibles');
    await waitFor(() => expect(pedidos('sedes').at(-1)).toMatchObject({ orden: 'disponibles', pagina: '1' }));
  });

  it('los filtros se aplican juntos y al cambiar de universidad se suelta la sede', async () => {
    abrir();
    await screen.findByRole('option', { name: 'Universidad Uno' });
    await userEvent.selectOptions(screen.getByLabelText('Universidad'), '1');
    await userEvent.selectOptions(screen.getByLabelText('Sede'), '11');
    const antes = get.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar filtros' }));
    await waitFor(() => expect(pedidos('contactos').at(-1)).toMatchObject({ universidad_id: '1', sede_id: '11' }));
    expect(get.mock.calls.length).toBe(antes + 3);
    await userEvent.selectOptions(screen.getByLabelText('Universidad'), '2');
    expect(screen.getByLabelText('Sede')).toHaveValue('');
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar filtros' }));
    await waitFor(() => expect(pedidos('recorrido').at(-1).universidad_id).toBe('2'));
    expect(pedidos('recorrido').at(-1)).not.toHaveProperty('sede_id');
  });

  it('un periodo al revés o demasiado largo se explica sin consultar', async () => {
    abrir();
    await screen.findByRole('table', { name: 'Actividad por paso' });
    const antes = get.mock.calls.length;
    const { hasta } = pedidos('recorrido')[0];
    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: hasta } });
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-01-01' } });
    fireEvent.submit(screen.getByLabelText('Desde').closest('form'));
    expect(screen.getByRole('alert')).toHaveTextContent('La fecha inicial no puede ser posterior');
    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2024-01-01' } });
    fireEvent.submit(screen.getByLabelText('Desde').closest('form'));
    expect(screen.getByRole('alert')).toHaveTextContent('366 días como máximo');
    expect(get.mock.calls.length).toBe(antes);
  });

  it('si un bloque falla, los demás siguen y se puede reintentar', async () => {
    respuestas.sedes = new Error('caido');
    abrir();
    const aviso = await screen.findByRole('alert');
    expect(await screen.findByRole('table', { name: 'Contactos por origen' })).toBeInTheDocument();
    respuestas.sedes = sedes;
    await userEvent.click(within(aviso).getByRole('button', { name: 'Volver a intentar' }));
    expect(await screen.findByRole('table', { name: 'Comparación de sedes' })).toBeInTheDocument();
  });

  it('sin actividad lo dice con palabras', async () => {
    respuestas.recorrido = { ...recorrido, actividad: recorrido.actividad.map((e) => ({ ...e, unicos: 0, eventos: 0, sin_fecha: 0 })) };
    abrir();
    expect(await screen.findByText('No hubo actividad en este periodo.')).toBeInTheDocument();
    cleanup();
    // si no se sabe cuantos vieron la ficha, no se puede afirmar que no hubo nada
    respuestas.recorrido = { ...respuestas.recorrido, cohorte: null, actividad: respuestas.recorrido.actividad.map((e) => (e.etapa === 'vista' ? { ...e, unicos: null } : e)) };
    abrir();
    expect(await screen.findByText('Sin datos', { selector: 'table[aria-labelledby] tr:first-child .crecimiento-falta' })).toBeInTheDocument();
    expect(screen.queryByText('No hubo actividad en este periodo.')).not.toBeInTheDocument();
  });
});

describe('registro discreto de contactos', () => {
  const partner = { nombre: 'Ana', uuid: 'u', telefono: '999111222', correo_contacto: 'ana@ejemplo.test' };
  const pintar = (onContacto) => render(<MemoryRouter><Propietario partner={partner} propiedadId={3} onContacto={onContacto} /></MemoryRouter>);

  it('avisa del canal sin impedir que el enlace se abra', () => {
    const avisar = vi.fn();
    pintar(avisar);
    // fireEvent devuelve false si alguien cancela la accion del enlace
    expect(fireEvent.click(screen.getByRole('link', { name: 'WhatsApp' }))).toBe(true);
    expect(fireEvent.click(screen.getByRole('link', { name: 'Correo' }))).toBe(true);
    expect(avisar.mock.calls).toEqual([['whatsapp'], ['correo']]);
  });

  it('sin sesión de estudiante el enlace funciona igual', () => {
    pintar(undefined);
    expect(fireEvent.click(screen.getByRole('link', { name: 'WhatsApp' }))).toBe(true);
  });

  it('un fallo del registro se queda dentro', async () => {
    const post = vi.spyOn(api, 'post').mockRejectedValue(new Error('caido'));
    await expect(anotarContacto(7, 'whatsapp')).resolves.toBeUndefined();
    expect(post).toHaveBeenCalledWith('/crecimiento/contactos', { cuarto_id: 7, canal: 'whatsapp' }, { auth: true });
  });

  it('abrir el chat lleva la oferta solo cuando viene de una', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({});
    await abrirConversacion(40, 11);
    await abrirConversacion(40);
    expect(post.mock.calls.map(([, cuerpo]) => JSON.stringify(cuerpo))).toEqual(['{"cuarto_id":40,"oferta_id":11}', '{"cuarto_id":40}']);
  });
});
