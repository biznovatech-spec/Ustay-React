import { useEffect, useState, useCallback } from 'react';
import { fetchUserPoints } from '@/infrastructure/services/puntos.service';

// saldo de puntos del partner, compartido por la cabecera y el panel de promociones
export const useSaldoPuntos = () => {
  const [puntos, setPuntos] = useState(0);
  const [ultimaRecarga, setUltimaRecarga] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    const usuarioId = localStorage.getItem('userId');
    if (!usuarioId) return setCargando(false);

    try {
      const datos = await fetchUserPoints(usuarioId);
      setPuntos(datos.puntos || 0);
      setUltimaRecarga(datos.ultimaRecarga || '');
    } catch (error) {
      console.error('Error al obtener puntos:', error);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { puntos, ultimaRecarga, cargando, recargar: cargar };
};
