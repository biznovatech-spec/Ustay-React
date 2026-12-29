// Prioridad: entorno de Nginx, compilación de Vite, API local de desarrollo.
export const API_URL = globalThis.USTAY_API_URL || import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
};
