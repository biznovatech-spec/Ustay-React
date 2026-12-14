import { api, conCache, invalidarCache, consultaDe } from '@/infrastructure/http';

// el saldo se consulta desde dos pantallas a la vez, asi que se comparte un rato
export const fetchUserPoints = (usuarioId) =>
  conCache(`saldo:${usuarioId}`, () => api.get(`/puntos/saldo/${usuarioId}`, { auth: true }), 30000);

export const fetchPuntosHistorial = (usuarioId, parametros = {}) =>
  api.get(`/puntos/historial/${usuarioId}${consultaDe(parametros)}`, { auth: true });

// los planes casi no cambian: basta con pedirlos una vez cada cinco minutos
export const fetchPlanesPromocion = () =>
  conCache('planes', () => api.get('/puntos/planes', { auth: true }), 300000);

// cualquier movimiento deja el saldo viejo sin valor
const tocarSaldo = (resultado) => {
  invalidarCache('saldo');
  invalidarCache('cuartos');
  return resultado;
};

export const recargarPuntos = (datos) =>
  api.post('/puntos/recargar', datos, { auth: true }).then(tocarSaldo);

export const activarPromocion = (datos) =>
  api.post('/puntos/promocionar', datos, { auth: true }).then(tocarSaldo);

export const cancelarPromocion = (promocion_id) =>
  api.post('/puntos/cancelar-promocion', { promocion_id }, { auth: true }).then(tocarSaldo);

export const getHistorialPromocionByCuarto = (cuartoId, parametros = {}) =>
  api.get(`/puntos/historial/cuarto/${cuartoId}${consultaDe(parametros)}`, { auth: true });
