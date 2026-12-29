import { api, consultaDe } from '@/infrastructure/http';

const RUTA = '/crecimiento';
const AUTH = { auth: true };

// lo que lee administracion
export const obtenerRecorrido = (parametros) => api.get(`${RUTA}/recorrido${consultaDe(parametros)}`, AUTH);
export const obtenerSedes = (parametros) => api.get(`${RUTA}/sedes${consultaDe(parametros)}`, AUTH);
export const obtenerContactos = (parametros) => api.get(`${RUTA}/contactos${consultaDe(parametros)}`, AUTH);

// el enlace se abre igual aunque esto falle: el estudiante no tiene por que enterarse
export const anotarContacto = (cuartoId, canal) =>
  api.post(`${RUTA}/contactos`, { cuarto_id: cuartoId, canal }, AUTH).catch(() => {});
