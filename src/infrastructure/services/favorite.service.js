import { api, consultaDe } from '@/infrastructure/http';

export const getFavorites = (usuarioId, parametros = {}) =>
  api.get(`/favorito/usuario/${usuarioId}${consultaDe(parametros)}`, { auth: true });

// solo dice si ese cuarto esta guardado, sin traerse la lista
export const getFavoriteOfRoom = (usuarioId, cuartoId) =>
  api.get(`/favorito/usuario/${usuarioId}/cuarto/${cuartoId}`, { auth: true });

export const addFavorite = (usuarioId, cuartoId) =>
  api.post('/favorito', { usuario_id: usuarioId, cuarto_id: cuartoId }, { auth: true });

export const removeFavorite = (favoritoId) => api.delete(`/favorito/${favoritoId}`, { auth: true });

// todos los cuartos guardados del usuario, para marcar los corazones de una pagina entera
export const getFavoriteIds = (usuarioId) =>
  api.get(`/favorito/usuario/${usuarioId}/ids`, { auth: true });
