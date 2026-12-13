// Prioridad: entorno de Nginx, compilación de Vite, API predeterminada.
export const API_URL = globalThis.USTAY_API_URL || import.meta.env.VITE_API_URL || 'https://api.truskis.xyz';

export const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
};
