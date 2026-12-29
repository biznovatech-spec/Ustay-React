import { api } from '@/infrastructure/http';

const ruta = (reservaId) => '/pagos/prueba/reservas/' + reservaId + '/orden';

export const consultarOrdenPrueba = (reservaId) =>
  api.get(ruta(reservaId), { auth: true });

export const generarOrdenPrueba = (reservaId) =>
  api.post(ruta(reservaId), {}, { auth: true });
