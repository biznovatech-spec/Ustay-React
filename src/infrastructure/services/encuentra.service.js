import { api, consultaDe } from '@/infrastructure/http';

const RUTA = '/encuentra';
const AUTH = { auth: true };

// lo que publica el estudiante
export const crearSolicitud = (datos) => api.post(`${RUTA}/solicitudes`, datos, AUTH);
export const misSolicitudes = (parametros) => api.get(`${RUTA}/solicitudes${consultaDe(parametros)}`, AUTH);
export const obtenerSolicitud = (id) => api.get(`${RUTA}/solicitudes/${id}`, AUTH);
export const cerrarSolicitud = (id) => api.post(`${RUTA}/solicitudes/${id}/cerrar`, {}, AUTH);
export const ofertasRecibidas = (id, parametros) =>
  api.get(`${RUTA}/solicitudes/${id}/ofertas${consultaDe(parametros)}`, AUTH);

// lo que ve y envia el partner: el servidor decide que solicitudes encajan con sus cuartos
export const solicitudesCompatibles = (parametros) => api.get(`${RUTA}/compatibles${consultaDe(parametros)}`, AUTH);
export const solicitudCompatible = (id) => api.get(`${RUTA}/compatibles/${id}`, AUTH);
export const ofrecerCuarto = (id, datos) => api.post(`${RUTA}/compatibles/${id}/ofertas`, datos, AUTH);
export const ofertasEnviadas = (parametros) => api.get(`${RUTA}/ofertas${consultaDe(parametros)}`, AUTH);
