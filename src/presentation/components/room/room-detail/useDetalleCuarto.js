import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchMiResena,
  fetchRoomById,
  fetchRooms,
  guardarResena,
} from '@/infrastructure/services/room.service';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useFavorites } from '@/presentation/contexts/FavoritesContext';
import { shuffleArray } from '@/presentation/utils/arrayHelpers';

const SIMILARES = 6;

// carga el cuarto, sus similares y la resena propia; el favorito lo lleva el contexto
export const useDetalleCuarto = (id) => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const { esFavorito, alternar } = useFavorites();
  const [cuarto, setCuarto] = useState(null);
  const [similares, setSimilares] = useState([]);
  const [resena, setResena] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    let vigente = true;

    const cargar = async () => {
      setCargando(true);
      try {
        const datos = await fetchRoomById(id);
        if (!vigente) return;
        setCuarto({ ...datos.cuarto, servicios: datos.servicios, fotos: datos.fotos || [] });

        // los similares son del mismo tipo: se piden siete y se descarta el actual
        const { cuartos } = await fetchRooms({
          tipo: datos.cuarto?.tipo_cuarto,
          porPagina: SIMILARES + 1,
        });
        if (!vigente || !Array.isArray(cuartos)) return;
        const otros = cuartos.filter((c) => c.cuarto_id !== parseInt(id, 10));
        setSimilares(shuffleArray(otros).slice(0, SIMILARES));
      } catch (error) {
        console.error('Error cargando el cuarto:', error);
      } finally {
        if (vigente) setCargando(false);
      }
    };

    cargar();
    return () => {
      vigente = false;
    };
  }, [id]);

  useEffect(() => {
    let vigente = true;
    if (!isAuthenticated) return setResena(0);

    fetchMiResena(id)
      .then((datos) => vigente && setResena(datos.resena?.calificacion || 0))
      .catch(() => vigente && setResena(0));

    return () => {
      vigente = false;
    };
  }, [id, isAuthenticated]);

  const marcarFavorito = useCallback(async () => {
    const resultado = await alternar(Number(id));
    const mensajes = {
      'sin-sesion': { mensaje: t('cuartos.iniciaSesionFavoritos'), tipo: 'warning' },
      agregado: { mensaje: t('cuartos.favoritoAgregado'), tipo: 'success' },
      quitado: { mensaje: t('cuartos.favoritoQuitado'), tipo: 'success' },
      error: { mensaje: t('cuartos.favoritoError'), tipo: 'error' },
    };
    setAviso(mensajes[resultado]);
  }, [alternar, id, t]);

  const compartir = useCallback(async () => {
    await navigator.clipboard.writeText(window.location.href);
    setAviso({ mensaje: t('cuartos.enlaceCopiado'), tipo: 'success' });
  }, [t]);

  // al puntuar cambia tambien la valoracion del cuarto, que la calcula el servidor
  const puntuar = useCallback(
    async (nota) => {
      if (!isAuthenticated) {
        return setAviso({ mensaje: t('cuartos.iniciaSesionResena'), tipo: 'warning' });
      }
      try {
        const { valoracion } = await guardarResena(id, { calificacion: nota });
        setResena(nota);
        setCuarto((actual) => (actual ? { ...actual, valoracion } : actual));
        setAviso({ mensaje: t('cuartos.resenaGuardada'), tipo: 'success' });
      } catch (error) {
        console.error('Error guardando la reseña:', error);
        setAviso({ mensaje: t('cuartos.resenaError'), tipo: 'error' });
      }
    },
    [id, isAuthenticated, t]
  );

  return {
    cuarto,
    similares,
    cargando,
    aviso,
    resena,
    esFavorito: esFavorito(Number(id)),
    limpiarAviso: () => setAviso(null),
    marcarFavorito,
    compartir,
    puntuar,
  };
};
