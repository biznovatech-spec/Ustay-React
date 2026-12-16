import { api } from '@/infrastructure/http';

// las consultas de antecedentes que ha pedido el partner
export const fetchVerificaciones = (parametros = {}) => {
  const busqueda = new URLSearchParams(
    Object.entries(parametros).filter(([, valor]) => valor !== '' && valor != null)
  ).toString();
  return api.get('/verificacion' + (busqueda ? '?' + busqueda : ''), { auth: true });
};

export const fetchResumenVerificaciones = () => api.get('/verificacion/resumen', { auth: true });

export const solicitarVerificacion = (datos) => api.post('/verificacion', datos, { auth: true });

export const eliminarVerificacion = (id) => api.delete('/verificacion/' + id, { auth: true });
