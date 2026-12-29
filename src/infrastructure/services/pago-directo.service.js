import { api } from '@/infrastructure/http';

const base = '/pagos/directos';
const reserva = id => base + '/reservas/' + id;
const config = id => base + '/cuartos/' + id + '/configuracion';

export const tarifasDirectas = id => api.get(base + '/cuartos/' + id + '/tarifas');
export const leerTarifaDirecta = id => api.get(config(id), { auth: true });
export const guardarTarifaDirecta = (id, datos) => api.put(config(id), datos, { auth: true });
export const verPagoDirecto = id => api.get(reserva(id), { auth: true });
export const cambiarPagoDirecto = (id, datos) => api.post(reserva(id), datos, { auth: true });
export const cerrarPagoDirecto = (id, inasistencia) =>
  api.post(reserva(id) + '/cerrar', { inasistencia }, { auth: true });
export const comisionesDirectas = () => api.get(base + '/comisiones', { auth: true });

export const leerCobro = () => api.get(base + '/cobro', { auth: true });
export const guardarCobro = datos => api.put(base + '/cobro', datos, { auth: true });
export const destinoPago = (id, metodo) => api.get(base + '/cuartos/' + id + '/cobro/' + metodo, { auth: true });

const liquidaciones = admin => base + (admin ? '/admin' : '') + '/liquidaciones';
export const listarLiquidaciones = admin => api.get(liquidaciones(admin), { auth: true });
export const comprobanteMensual = (admin, id) => api.get(liquidaciones(admin) + '/' + id, { auth: true });
export const pagarComisiones = datos => api.post(liquidaciones(false), datos, { auth: true });
export const resolverLiquidacion = (id, datos) => api.post(liquidaciones(true) + '/' + id, datos, { auth: true });
