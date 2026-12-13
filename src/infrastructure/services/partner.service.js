import { api, consultaDe } from '@/infrastructure/http';

export const fetchDashboard = () => api.get('/partner/dashboard', { auth: true });

// lo que el usuario ve de su propia solicitud
export const fetchMiSolicitud = () => api.get('/partner/solicitud/me', { auth: true });

export const crearSolicitudPartner = (datos) =>
  api.post('/partner/solicitud', datos, { auth: true });

// vista del administrador
export const fetchSolicitudes = (parametros = {}) =>
  api.get(`/partner/solicitudes${consultaDe(parametros)}`, { auth: true });

export const responderSolicitud = (solicitudId, estado, motivo) =>
  api.put(`/partner/solicitud/${solicitudId}`, { estado, motivo }, { auth: true });
