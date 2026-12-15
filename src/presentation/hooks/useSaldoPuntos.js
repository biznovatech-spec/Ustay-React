import { useEffect, useState, useCallback } from 'react';
import { fetchRecargas } from '@/infrastructure/services/room.service';
import { fetchUserPoints } from '@/infrastructure/services/puntos.service';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';

// saldo de puntos del partner, compartido por la cabecera y el panel de promociones
export const useSaldoPuntos = () => {
  const usuarioId = useUsuarioId();
  const [error, setError] = useState(false);
  const [puntos, setPuntos] = useState(0);
  const [ultimaRecarga, setUltimaRecarga] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    if (!usuarioId) return setCargando(false);

    setCargando(true);
    setError(false);
    try {
      const datos = await fetchUserPoints(usuarioId);
      setPuntos(datos.puntos || 0);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
    }
  }, [usuarioId]);

  useEffect(() => {
    cargar();
    let vigente = true;
    if (usuarioId) fetchRecargas(usuarioId, { pagina: 1, porPagina: 1 })
      .then(({ recargas }) => {
        if (vigente) setUltimaRecarga(prev => prev || recargas[0]?.fecha_recarga || '');
      })
      .catch(() => {});
    return () => { vigente = false; };
  }, [cargar, usuarioId]);

  return { error, puntos, ultimaRecarga, setUltimaRecarga, cargando, recargar: cargar };
};
