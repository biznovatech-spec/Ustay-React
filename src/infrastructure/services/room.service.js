import { api, conCache, consultaDe } from '@/infrastructure/http';
import { CLAVE_CUARTOS, escribir } from './escritura';

// el servidor devuelve la pagina pedida y cuantos cuartos hay en total
export const fetchRooms = (parametros = {}) => {
  const ruta = `/cuarto${consultaDe(parametros)}`;
  return conCache(`${CLAVE_CUARTOS}:${ruta}`, () => api.get(ruta));
};

// tipos, zonas y rango de precios para la barra de filtros
export const fetchFiltrosCuarto = () =>
  conCache('filtros-cuarto', () => api.get('/cuarto/filtros'), 300000);

// al abrir el enlace de un cuarto, el index ya lo pidio (ver index.html): sirve una vez
const adelantado = (ruta) => {
  const previo = globalThis.viveacaAdelanto;
  if (previo?.ruta !== ruta) return null;
  globalThis.viveacaAdelanto = undefined;
  return previo.datos;
};

export const fetchRoomPublico = async (referencia) => {
  const ruta = `/cuarto/publico/${encodeURIComponent(referencia)}`;
  return (await adelantado(ruta)) ?? api.get(ruta);
};

export const fetchRoomById = (id) => api.get(`/cuarto/${id}`, { auth: true });

export const fetchRoomByUuid = (uuid) => api.get(`/cuarto/uuid/${uuid}`);

// una sola peticion para todos los cuartos que se comparan
export const compareRooms = (ids) =>
  api.get(`/cuarto/compare?ids=${ids.join(',')}`, { auth: true });

export const createRoom = (datos) => escribir(api.post('/cuarto', datos, { auth: true }));

export const updateRoom = (id, datos) => escribir(api.put(`/cuarto/${id}`, datos, { auth: true }));

export const deleteRoom = (id) => escribir(api.delete(`/cuarto/${id}`, { auth: true }));

export const fetchRecargas = (usuarioId, parametros = {}) =>
  api.get(`/puntos/recargas/${usuarioId}${consultaDe(parametros)}`, { auth: true });

// la resena propia del cuarto, y su guardado; al cambiarla cambia la valoracion
export const fetchMiResena = (cuartoId) => api.get(`/resena/mia/${cuartoId}`, { auth: true });

// la resena cambia la valoracion que sale en las tarjetas
export const guardarResena = (cuartoId, datos) =>
  escribir(api.put(`/resena/cuarto/${cuartoId}`, datos, { auth: true }));

export const eliminarResena = (cuartoId) => escribir(api.delete(`/resena/cuarto/${cuartoId}`, { auth: true }));
