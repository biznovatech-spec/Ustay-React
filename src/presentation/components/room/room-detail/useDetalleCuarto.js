import { copiarEnlaceCuarto } from '@/shared/rutasCuarto';
import { api } from '@/infrastructure/http';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  fetchRoomPublico,
  fetchRooms,
} from '@/infrastructure/services/room.service';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useFavorites } from '@/presentation/contexts/FavoritesContext';
import { shuffleArray } from '@/presentation/utils/arrayHelpers';

import { ROLES } from '@/shared/roles';

const SIMILARES = 6;

// carga el cuarto, sus similares y la resena propia; el favorito lo lleva el contexto
export const useDetalleCuarto = (id) => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  const puedeResenar = isAuthenticated && Number(user?.rol_id) === ROLES.USUARIO;
  const { esFavorito, alternar } = useFavorites();
  const [cuarto, setCuarto] = useState(null);
  const [similares, setSimilares] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState(null);
  const [enlaceManual, setEnlaceManual] = useState(null);
  // separa el cuarto que no existe del servidor que fallo: no son lo mismo para quien mira
  const [fallo, setFallo] = useState(null);
  const [intento, reintentar] = useState(0);

  useEffect(() => {
    let vigente = true;

    let llegoElCuarto = false;

    setCargando(true);

    const cargar = async () => {
      try {
        const datos = await fetchRoomPublico(id);
        if (!vigente) return;
        setFallo(null);
        setCuarto({ ...datos.cuarto, servicios: datos.servicios, fotos: datos.fotos || [] });
        llegoElCuarto = true;

        setCargando(false);
        if (datos.cuarto.uuid && datos.cuarto.uuid !== id) return;

        // los similares son del mismo tipo: se piden siete y se descarta el actual
        const { cuartos } = await fetchRooms({
          tipo: datos.cuarto?.tipo_cuarto,
          porPagina: SIMILARES + 1,
        });
        if (!vigente) return;
        const otros = (Array.isArray(cuartos) ? cuartos : []).filter((c) => Number(c.cuarto_id) !== Number(datos.cuarto.cuarto_id));
        setSimilares(shuffleArray(otros).slice(0, SIMILARES));
      } catch (error) {
        console.error('Error cargando el cuarto:', error);
        if (vigente) {
          setCargando(false);
          setSimilares([]);
          if (!llegoElCuarto) setFallo(error?.status === 404 ? 'noExiste' : 'servidor');
        }
      }
    };

    cargar();
    return () => {
      vigente = false;
    };
  }, [id, intento]);

  const cuartoId = cuarto?.cuarto_id;
  useEffect(() => {
    if (puedeResenar && cuartoId && id === (cuarto.uuid || String(cuartoId))) {
      api.post('/participacion/cuartos/' + cuartoId + '/vista', {}, { auth: true }).catch(() => {});
    }
  }, [id, cuartoId, cuarto?.uuid, puedeResenar, user?.id, user?.usuario_id]);

  const marcarFavorito = useCallback(async () => {
    const resultado = await alternar(cuartoId);
    const mensajes = {
      'sin-sesion': { mensaje: t('cuartos.iniciaSesionFavoritos'), tipo: 'warning' },
      agregado: { mensaje: t('cuartos.favoritoAgregado'), tipo: 'success' },
      quitado: { mensaje: t('cuartos.favoritoQuitado'), tipo: 'success' },
      error: { mensaje: t('cuartos.favoritoError'), tipo: 'error' },
    };
    setAviso(mensajes[resultado]);
  }, [alternar, cuartoId, t]);

  const compartir = useCallback(async () => {
    const { enlace, copiado } = await copiarEnlaceCuarto(cuarto);
    setAviso(copiado ? { mensaje: t('cuartos.enlaceCopiado'), tipo: 'success' } : null);
    setEnlaceManual(copiado ? null : enlace);
    return copiado;
  }, [cuarto, t]);

  // cambio: una reseña mas, una menos o la misma corregida
  const actualizarValoracion = (valoracion, cambio = 0) => setCuarto(actual => actual ? {
    ...actual, valoracion, tiene_resenas: Number(valoracion) > 0,
    ...(actual.resenas != null && { resenas: Math.max(0, actual.resenas + cambio) }),
  } : actual);

  return {
    fallo,
    reintentar: () => reintentar((n) => n + 1),
    cuarto,
    similares,
    cargando,
    aviso,
    esFavorito: esFavorito(cuartoId),
    limpiarAviso: () => setAviso(null),
    marcarFavorito,
    compartir,
    enlaceManual,
    cerrarEnlace: () => setEnlaceManual(null),
    actualizarValoracion,
    puedeResenar,
    visitante: !isAuthenticated,
    cuenta: user?.usuario_id ?? user?.id ?? user?.uuid ?? user?.rol_id,
  };
};
