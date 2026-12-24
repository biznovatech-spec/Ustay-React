// lo que comparten las pantallas de administracion e inspeccion
export const acceso = { auth: true };
export const campo = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm';
export const momento = valor => new Date(valor).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Lima' });
export const dia = valor => new Date(valor).toLocaleDateString('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });
export const ROLES = { 1: 'Usuario', 2: 'Partner', 3: 'Administrador', 4: 'Inspector' };
