// la URL sale del .env; sin variable se usa la API de produccion
export const API_URL = import.meta.env.VITE_API_URL || 'https://api.truskis.xyz';

export const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
};
