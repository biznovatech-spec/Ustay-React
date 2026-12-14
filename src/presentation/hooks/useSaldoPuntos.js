import { useEffect, useState, useCallback } from 'react';
import { fetchRecargas } from '@/infrastructure/services/room.service';
import { fetchUserPoints } from '@/infrastructure/services/puntos.service';

// saldo de puntos del partner, compartido por la cabecera y el panel de promociones
export const useSaldoPuntos = () => {
  const [error, setError] = useState(false);
  const [puntos, setPuntos] = useState(0);
  const [ultimaRecarga, setUltimaRecarga] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    const usuarioId = localStorage.getItem('userId');
    if (!usuarioId) return setCargando(false);

    setCargando(true);
    setError(false);
    try {
      const datos = await fetchUserPoints(usuarioId);
      setPuntos(datos.puntos || 0);
    } catch (error) {
      setError(true);
      console.error('Error al obtener puntos:', error);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
    const id = localStorage.getItem('userId');
    let vigente = true;
    if (id) fetchRecargas(id, { pagina: 1, porPagina: 1 })
      .then(({ recargas }) => {
        if (vigente) setUltimaRecarga(prev => prev || recargas[0]?.fecha_recarga || '');
      })
      .catch(() => {});
    return () => { vigente = false; };
  }, [cargar]);

  return { error, puntos, ultimaRecarga, setUltimaRecarga, cargando, recargar: cargar };
};
