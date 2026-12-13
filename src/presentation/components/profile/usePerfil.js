import { useCallback, useEffect, useState } from 'react';
import { fetchProfile } from '@/infrastructure/services/user.service';

// el perfil que comparten todas las pantallas de configuracion
export const usePerfil = () => {
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(false);
    try {
      const datos = await fetchProfile();
      setPerfil(datos.user);
    } catch (fallo) {
      console.error('Error al obtener el perfil:', fallo);
      setError(true);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return { perfil, setPerfil, cargando, error, recargar: cargar };
};
