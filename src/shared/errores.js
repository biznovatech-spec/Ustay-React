import i18n from '@/i18n';
import es from '@/i18n/locales/es.json';

// el servidor responde en español: su texto exacto esta en "errores" de es.json y de ahi sale la clave
const claves = new Map(Object.entries(es.errores).map(([clave, texto]) => [texto, clave]));

// cada navegador nombra a su manera la caida de la red
['Failed to fetch', 'Load failed', 'NetworkError when attempting to fetch resource.']
  .forEach((texto) => claves.set(texto, 'conexion'));

// un mensaje que no conocemos se muestra tal cual viene
export const traducirError = (mensaje) =>
  claves.has(mensaje) ? i18n.t(`errores.${claves.get(mensaje)}`) : mensaje;
