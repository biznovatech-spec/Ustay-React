import { api } from '@/infrastructure/http';
export const universidades = (soloConCuartos = false) =>
  api.get(soloConCuartos ? '/geo/universidades/catalogo' : '/geo/universidades');
export const cercanas = (lat, lng) => api.get('/geo/cercanas?latitud='+encodeURIComponent(lat)+'&longitud='+encodeURIComponent(lng));
export const rutaUniversitaria = (propiedad, sede, modo) => api.get('/geo/propiedades/'+propiedad+'/ruta/'+sede+'?modo='+modo);
export const leerPreferencia = () => api.get('/geo/preferencia', {auth:true});
export const guardarPreferencia = sede_id => api.put('/geo/preferencia',{sede_id},{auth:true});
export const descubrirSedes = (lat,lng) => api.get('/geo/descubrir?latitud='+encodeURIComponent(lat)+'&longitud='+encodeURIComponent(lng), {auth:true});
export const proponerSede = datos => api.post('/geo/propuestas',datos,{auth:true});
