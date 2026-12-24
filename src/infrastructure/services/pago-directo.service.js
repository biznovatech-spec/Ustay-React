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
