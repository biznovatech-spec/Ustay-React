import { api } from '@/infrastructure/http';

export const fetchTerminosPendientes = () => api.get('/legal/pendientes', { auth: true });

export const aceptarDocumento = (documento_id) =>
  api.post('/legal/aceptaciones', { documento_id, acepta: true }, { auth: true });
