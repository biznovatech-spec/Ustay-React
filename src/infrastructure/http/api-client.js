import { API_URL } from '@/infrastructure/config/api.config';
import { ApiError } from './api-error';

const TOKEN = 'token';

export const obtenerToken = () => localStorage.getItem(TOKEN);

// Content-Type solo cuando hay cuerpo: en un GET obliga al navegador a preguntar
// permiso aparte antes de cada peticion, y eso cuesta un viaje entero de ida y vuelta
const construirCabeceras = (auth, conCuerpo) => {
  const cabeceras = { Accept: 'application/json' };
  if (conCuerpo) cabeceras['Content-Type'] = 'application/json';
  if (!auth) return cabeceras;

  const token = obtenerToken();
  if (!token) throw new ApiError('No autorizado: token no encontrado', 401);
  return { ...cabeceras, Authorization: `Bearer ${token}` };
};

// unico punto donde la app habla con la API
const pedir = async (ruta, { metodo = 'GET', cuerpo, auth = false, error } = {}) => {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers: construirCabeceras(auth, cuerpo !== undefined),
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    throw new ApiError(datos?.message || error || 'Error al comunicarse con el servidor', respuesta.status, datos);
  }

  return datos;
};

export const api = {
  get: (ruta, opciones) => pedir(ruta, { ...opciones, metodo: 'GET' }),
  post: (ruta, cuerpo, opciones) => pedir(ruta, { ...opciones, metodo: 'POST', cuerpo }),
  put: (ruta, cuerpo, opciones) => pedir(ruta, { ...opciones, metodo: 'PUT', cuerpo }),
  delete: (ruta, opciones) => pedir(ruta, { ...opciones, metodo: 'DELETE' }),
};
