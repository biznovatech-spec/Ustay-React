import { api, invalidarCache, consultaDe } from '@/infrastructure/http';

export const getAllProperties = (parametros = {}) =>
  api.get(`/propiedad${consultaDe(parametros)}`, { auth: true });

export const getPropertyById = (id) => api.get(`/propiedad/${id}`, { auth: true });

export const getPropertyByUuid = (uuid) => api.get(`/propiedad/uuid/${uuid}`, { auth: true });

export const getPropertiesByPartner = (partnerId, parametros = {}) =>
  api.get(`/propiedad/partner/${partnerId}${consultaDe(parametros)}`, { auth: true });

export const getRoomsByPartner = (partnerId, parametros = {}) =>
  api.get(`/cuarto/partnerRoom/${partnerId}${consultaDe(parametros)}`, { auth: true });

// propiedades, pisos y numeros de cuarto para los desplegables del panel
export const getPartnerRoomFilters = (partnerId) =>
  api.get(`/cuarto/partnerRoom/${partnerId}/filtros`, { auth: true });

export const createProperty = async (datos) => {
  const creada = await api.post('/propiedad', datos, { auth: true });
  invalidarCache('cuartos');
  return creada;
};

export const updateProperty = async (id, datos) => {
  const actualizada = await api.put(`/propiedad/propiedad-edit/${id}`, datos, { auth: true });
  invalidarCache('cuartos');
  return actualizada;
};

export const deleteProperty = async (id, confirmarCuartos = false) => {
  const borrada = await api.delete(`/propiedad/${id}${confirmarCuartos ? '?confirmarCuartos=true' : ''}`, { auth: true });
  invalidarCache('cuartos');
  return borrada;
};

export const getZonas = () => api.get('/propiedad/zonas');

export const solicitarVerificacion = (id) =>
  api.post('/propiedad/' + id + '/verificacion', {}, { auth: true });

export const pendientes = () => api.get('/propiedad/pendientes', { auth: true });

export const resolver = (id, resultado, observaciones) =>
  api.put('/propiedad/' + id + '/verificacion', { resultado, observaciones }, { auth: true });
