import { API_URL } from '@/infrastructure/config/api.config';
import { ApiError } from './api-error';

const TOKEN = 'token';

export const obtenerToken = () => localStorage.getItem(TOKEN);

// quien lleva la sesion se entera aqui de que el servidor ya no la acepta
let alCaducar = null;
export const escucharSesionCaducada = (aviso) => {
  alCaducar = aviso;
  return () => { if (alCaducar === aviso) alCaducar = null; };
};

// Content-Type solo cuando hay cuerpo: en un GET obliga al navegador a preguntar
// permiso aparte antes de cada peticion, y eso cuesta un viaje entero de ida y vuelta
const construirCabeceras = (auth, cuerpo) => {
  const cabeceras = { Accept: 'application/json' };
  if (cuerpo !== undefined) cabeceras['Content-Type'] = cuerpo instanceof Blob ? cuerpo.type : 'application/json';
  if (!auth) return cabeceras;

  const token = obtenerToken();
  if (!token) throw new ApiError('No autorizado: token no encontrado', 401);
  return { ...cabeceras, Authorization: `Bearer ${token}` };
};

// unico punto donde la app habla con la API
const pedir = async (ruta, { metodo = 'GET', cuerpo, auth = false, error, como = 'json' } = {}) => {
  const opciones = {
    method: metodo,
    headers: construirCabeceras(auth, cuerpo),
    body: cuerpo === undefined || cuerpo instanceof Blob ? cuerpo : JSON.stringify(cuerpo),
  };
  // sin respuesta no hay codigo: el 0 distingue un corte de red de un rechazo
  const respuesta = await fetch(`${API_URL}${ruta}`, opciones).catch(() => {
    throw new ApiError('No pudimos conectar con el servidor. Revisa tu conexión.', 0);
  });

  if (respuesta.ok && como === 'blob') return respuesta.blob();

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    // si mientras tanto se renovo el token, el rechazo es del anterior y no cierra nada
    if (datos?.codigo === 'sesion_invalida' && opciones.headers.Authorization === `Bearer ${obtenerToken()}`) alCaducar?.();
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
