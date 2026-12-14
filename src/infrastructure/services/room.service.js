import { api, conCache, invalidarCache, consultaDe } from '@/infrastructure/http';

const CLAVE_LISTADO = 'cuartos';

// el servidor devuelve la pagina pedida y cuantos cuartos hay en total
export const fetchRooms = (parametros = {}) => {
  const ruta = `/cuarto${consultaDe(parametros)}`;
  return conCache(`${CLAVE_LISTADO}:${ruta}`, () => api.get(ruta));
};

// tipos, zonas y rango de precios para la barra de filtros
export const fetchFiltrosCuarto = () =>
  conCache('filtros-cuarto', () => api.get('/cuarto/filtros'), 300000);

export const fetchRoomPublico = (referencia) => api.get(`/cuarto/publico/${encodeURIComponent(referencia)}`);

export const fetchRoomById = (id) => api.get(`/cuarto/${id}`, { auth: true });

export const fetchRoomByUuid = (uuid) => api.get(`/cuarto/uuid/${uuid}`);

// una sola peticion para todos los cuartos que se comparan
export const compareRooms = (ids) =>
  api.get(`/cuarto/compare?ids=${ids.join(',')}`, { auth: true });

export const createRoom = async (datos) => {
  const creado = await api.post('/cuarto', datos, { auth: true });
  invalidarCache(CLAVE_LISTADO);
  return creado;
};

export const updateRoom = async (id, datos) => {
  const actualizado = await api.put(`/cuarto/${id}`, datos, { auth: true });
  invalidarCache(CLAVE_LISTADO);
  return actualizado;
};

export const deleteRoom = async (id) => {
  const borrado = await api.delete(`/cuarto/${id}`, { auth: true });
  invalidarCache(CLAVE_LISTADO);
  return borrado;
};

export const fetchRecargas = (usuarioId, parametros = {}) =>
  api.get(`/puntos/recargas/${usuarioId}${consultaDe(parametros)}`, { auth: true });

// la resena propia del cuarto, y su guardado; al cambiarla cambia la valoracion
export const fetchMiResena = (cuartoId) => api.get(`/resena/mia/${cuartoId}`, { auth: true });

export const guardarResena = async (cuartoId, datos) => {
  const guardada = await api.put(`/resena/cuarto/${cuartoId}`, datos, { auth: true });
  invalidarCache(CLAVE_LISTADO);
  return guardada;
};

export const eliminarResena = async (cuartoId) => {
  const resultado = await api.delete(`/resena/cuarto/${cuartoId}`, { auth: true });
  invalidarCache(CLAVE_LISTADO);
  return resultado;
};
