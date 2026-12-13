import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  addFavorite,
  getFavoriteIds,
  removeFavorite,
} from '@/infrastructure/services/favorite.service';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext(null);

// los favoritos del usuario se piden una vez y los comparten todas las tarjetas
export const FavoritesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const usuarioId = localStorage.getItem('userId');
  const [guardados, setGuardados] = useState({});

  const cargar = useCallback(async () => {
    if (!isAuthenticated || !usuarioId) return setGuardados({});
    try {
      const { favoritos } = await getFavoriteIds(usuarioId);
      setGuardados(favoritos || {});
    } catch {
      setGuardados({});
    }
  }, [isAuthenticated, usuarioId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // el corazon cambia al momento y se corrige solo si la peticion falla
  const alternar = useCallback(
    async (cuartoId) => {
      if (!isAuthenticated || !usuarioId) return 'sin-sesion';

      const favoritoId = guardados[cuartoId];
      const previos = guardados;

      try {
        if (favoritoId) {
          setGuardados((actuales) => {
            const resto = { ...actuales };
            delete resto[cuartoId];
            return resto;
          });
          await removeFavorite(favoritoId);
          return 'quitado';
        }
        setGuardados((actuales) => ({ ...actuales, [cuartoId]: true }));
        const { favorito_id: nuevo } = await addFavorite(usuarioId, cuartoId);
        setGuardados((actuales) => ({ ...actuales, [cuartoId]: nuevo }));
        return 'agregado';
      } catch {
        setGuardados(previos);
        return 'error';
      }
    },
    [guardados, isAuthenticated, usuarioId]
  );

  const valor = useMemo(
    () => ({
      esFavorito: (cuartoId) => Boolean(guardados[cuartoId]),
      alternar,
      recargar: cargar,
    }),
    [guardados, alternar, cargar]
  );

  return <FavoritesContext.Provider value={valor}>{children}</FavoritesContext.Provider>;
};

export const useFavorites = () => {
  const contexto = useContext(FavoritesContext);
  if (!contexto) throw new Error('useFavorites necesita estar dentro de FavoritesProvider');
  return contexto;
};
