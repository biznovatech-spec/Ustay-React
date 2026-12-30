import { api, obtenerToken } from '@/infrastructure/http';

export const fetchChatbot = () => api.get('/chatbot');

// responde tambien sin cuenta; con sesion, el servidor sabe si pregunta un estudiante o un partner
export const preguntarChatbot = ({ mensaje }) =>
  api.post('/chatbot/mensajes', { message: mensaje }, { auth: Boolean(obtenerToken()) });
