import i18n from '@/i18n';

// el servidor responde en español: su texto exacto esta en "errores" de es.json y de ahi sale la clave
// (el español siempre esta cargado: es el respaldo de los demas idiomas)
let claves;
const buscar = (mensaje) => {
  claves ??= new Map([
    ...Object.entries(i18n.getResourceBundle('es', 'traduccion')?.errores ?? {}).map(([clave, texto]) => [texto, clave]),
    // cada navegador nombra a su manera la caida de la red
    ...['Failed to fetch', 'Load failed', 'NetworkError when attempting to fetch resource.'].map((texto) => [texto, 'conexion']),
  ]);
  return claves.get(mensaje);
};

// un mensaje que no conocemos se muestra tal cual viene
export const traducirError = (mensaje) =>
  buscar(mensaje) ? i18n.t(`errores.${buscar(mensaje)}`) : mensaje;
