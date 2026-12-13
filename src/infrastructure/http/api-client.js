import { API_URL } from '@/infrastructure/config/api.config';
import { ApiError } from './api-error';

const TOKEN = 'token';

export const obtenerToken = () => localStorage.getItem(TOKEN);

const construirCabeceras = (auth) => {
  const cabeceras = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (!auth) return cabeceras;

  const token = obtenerToken();
  if (!token) throw new ApiError('No autorizado: token no encontrado', 401);
  return { ...cabeceras, Authorization: `Bearer ${token}` };
};

// unico punto donde la app habla con la API
const pedir = async (ruta, { metodo = 'GET', cuerpo, auth = false, error } = {}) => {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: metodo,
    headers: construirCabeceras(auth),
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
