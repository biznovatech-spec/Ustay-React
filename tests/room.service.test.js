import { describe, test, expect, vi, beforeEach } from 'vitest';
import { invalidarCache } from '@/infrastructure/http/cache';
import {
  fetchRooms,
  fetchRoomById,
  compareRooms,
  createRoom,
  fetchRecargas,
} from '@/infrastructure/services/room.service';

const ok = (cuerpo) => ({ ok: true, status: 200, json: async () => cuerpo });

describe('room.service', () => {
  beforeEach(() => {
    invalidarCache();
    localStorage.setItem('token', 'abc123');
    global.fetch = vi.fn().mockResolvedValue(ok({ cuartos: [{ cuarto_id: 1 }] }));
  });

  test('el listado se pide una sola vez aunque lo llamen varias pantallas', async () => {
    await Promise.all([fetchRooms(), fetchRooms(), fetchRooms()]);

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/cuarto$/);
  });

  test('comparar varios cuartos es una sola peticion', async () => {
    await compareRooms([1, 2, 3]);

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/cuarto\/compare\?ids=1,2,3$/);
  });

  test('el detalle pide el cuarto por su id', async () => {
    await fetchRoomById(7);

    expect(global.fetch.mock.calls[0][0]).toMatch(/\/cuarto\/7$/);
  });

  test('crear un cuarto deja sin valor el listado guardado', async () => {
    await fetchRooms();
    await createRoom({ nombre: 'Cuarto nuevo' });
    await fetchRooms();

    const rutas = global.fetch.mock.calls.map(([ruta]) => ruta);
    expect(rutas.filter((r) => r.endsWith('/cuarto')).length).toBe(3);
  });

  test('las recargas salen de la ruta de puntos con su paginacion', async () => {
    const paginacion = { pagina: 1, porPagina: 8, total: 2, totalPaginas: 1 };
    global.fetch.mockResolvedValue(ok({ recargas: [{ monto: 50 }], paginacion }));

    const datos = await fetchRecargas(2, { pagina: 1, porPagina: 8 });

    expect(global.fetch.mock.calls[0][0]).toMatch(/\/puntos\/recargas\/2\?pagina=1&porPagina=8$/);
    expect(datos.recargas).toEqual([{ monto: 50 }]);
    expect(datos.paginacion).toEqual(paginacion);
  });

  test('cada pagina del listado se guarda por separado', async () => {
    await fetchRooms({ pagina: 1, porPagina: 9 });
    await fetchRooms({ pagina: 1, porPagina: 9 });
    await fetchRooms({ pagina: 2, porPagina: 9 });

    expect(global.fetch).toHaveBeenCalledTimes(2);
    const rutas = global.fetch.mock.calls.map(([ruta]) => ruta);
    expect(rutas[0]).toMatch(/\/cuarto\?pagina=1&porPagina=9$/);
    expect(rutas[1]).toMatch(/\/cuarto\?pagina=2&porPagina=9$/);
  });

  test('los filtros vacios no llegan a la peticion', async () => {
    await fetchRooms({ pagina: 1, tipo: '', zonas: [], buscar: undefined, orden: 'precio' });

    expect(global.fetch.mock.calls[0][0]).toMatch(/\/cuarto\?pagina=1&orden=precio$/);
  });

  test('una lista de zonas viaja separada por comas', async () => {
    await fetchRooms({ zonas: ['Lince', 'San Miguel'] });

    expect(global.fetch.mock.calls[0][0]).toContain('zonas=Lince%2CSan+Miguel');
  });
});
