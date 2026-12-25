import { api, consultaDe } from '@/infrastructure/http';

const RUTA = '/premium';
const AUTH = { auth: true };
const leer = (ruta) => (parametros) => api.get(RUTA + ruta + consultaDe(parametros), AUTH);
const crear = (ruta, datos = {}) => api.post(RUTA + ruta, datos, AUTH);

// la suscripcion del partner
export const consultarPlan = () => api.get(`${RUTA}/plan`, AUTH);
export const probarPremium = () => crear('/plan/prueba');
export const cancelarPlan = (cancelar) => api.put(`${RUTA}/plan/cancelacion`, { cancelar }, AUTH);

export const resumenPremium = () => api.get(`${RUTA}/resumen`, AUTH);
export const listarOcupacion = leer('/cuartos');
export const reservasAceptadas = () => api.get(`${RUTA}/reservas`, AUTH);
export const consultarCalendario = leer('/calendario');
export const consultarReporte = leer('/reportes');
export const exportarReporte = (que, rango) => api.get(`${RUTA}/exportar/${que}${consultaDe(rango)}`, { ...AUTH, como: 'blob' });

export const listarInquilinos = leer('/inquilinos');
export const consultarInquilino = (id) => api.get(`${RUTA}/inquilinos/${id}`, AUTH);
export const crearInquilino = (datos) => crear('/inquilinos', datos);
export const editarInquilino = (id, datos) => api.put(`${RUTA}/inquilinos/${id}`, datos, AUTH);
export const borrarInquilino = (id) => api.delete(`${RUTA}/inquilinos/${id}`, AUTH);

export const listarAlquileres = leer('/alquileres');
export const consultarAlquiler = (id) => api.get(`${RUTA}/alquileres/${id}`, AUTH);
export const crearAlquiler = (datos) => crear('/alquileres', datos);
export const renovarAlquiler = (id, datos) => crear(`/alquileres/${id}/renovar`, datos);
export const cerrarAlquiler = (id, datos) => crear(`/alquileres/${id}/cerrar`, datos);
export const anularAlquiler = (id, datos) => crear(`/alquileres/${id}/anular`, datos);

// que se entrego con el cuarto y como volvio. tipo: 'entrega' o 'devolucion'
const inventario = (id, tipo = '') => `/alquileres/${id}/inventario${tipo && '/' + tipo}`;
export const consultarInventario = (id) => api.get(RUTA + inventario(id), AUTH);
export const abrirInventario = (id, tipo, datos) => crear(inventario(id, tipo), datos);
export const guardarInventario = (id, tipo, datos) => api.put(RUTA + inventario(id, tipo), datos, AUTH);
export const confirmarInventario = (id, tipo, datos) => crear(inventario(id, tipo) + '/confirmar', datos);
export const descartarInventario = (id, tipo) => api.delete(RUTA + inventario(id, tipo), AUTH);
export const subirFotoInventario = (id, tipo, linea, clave, archivo) =>
  api.post(`${RUTA + inventario(id, tipo)}/articulos/${linea}/fotos${consultaDe({ clave })}`, archivo, AUTH);
export const abrirFotoInventario = (id) => api.get(`${RUTA}/inventario/fotos/${id}`, { ...AUTH, como: 'blob' });
export const quitarFotoInventario = (id) => api.delete(`${RUTA}/inventario/fotos/${id}`, AUTH);

// lo que paga el inquilino al partner: se anota aqui, no pasa por Viveaca
export const listarMensualidades = leer('/mensualidades');
export const ajustarMensualidad = (id, importe) => api.put(`${RUTA}/mensualidades/${id}`, { importe }, AUTH);
export const abonar = (id, datos) => crear(`/mensualidades/${id}/abonos`, datos);
export const anularAbono = (id) => crear(`/abonos/${id}/anular`);
export const subirComprobanteAbono = (id, archivo) => api.post(`${RUTA}/abonos/${id}/comprobante`, archivo, AUTH);
export const abrirComprobanteAbono = (id) => api.get(`${RUTA}/abonos/${id}/comprobante`, { ...AUTH, como: 'blob' });

export const listarIncidencias = leer('/incidencias');
export const crearIncidencia = (datos) => crear('/incidencias', datos);
export const avanzarIncidencia = (id, datos) => api.put(`${RUTA}/incidencias/${id}`, datos, AUTH);

// administracion activa el plan a mano
export const listarPremium = leer('/admin/partners');
export const activarPremium = (id, datos) => crear(`/admin/partners/${id}/activar`, datos);
export const terminarPremium = (id) => crear(`/admin/partners/${id}/terminar`);

// los selectores necesitan la lista entera, no una pagina
export const todos = async (listar) => {
  const items = [];
  for (let pagina = 1; pagina <= 20; pagina += 1) {
    const r = await listar({ pagina, porPagina: 100 });
    items.push(...r.items);
    if (pagina >= r.paginacion.totalPaginas) break;
  }
  return items;
};
