import { api, obtenerToken } from '@/infrastructure/http';

export const fetchAsistente = () => api.get('/asistente');

// responde tambien sin cuenta; con sesion, el servidor sabe si pregunta un estudiante o un partner
export const preguntarAsistente = ({ mensaje, idioma, conversacion }) =>
  api.post('/asistente/mensajes', { mensaje, idioma, conversacion }, { auth: Boolean(obtenerToken()) });
