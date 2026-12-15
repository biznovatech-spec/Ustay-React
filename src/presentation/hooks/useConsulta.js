import { useCallback, useEffect, useRef, useState } from 'react';

// pide un dato al servidor una sola vez y descarta la respuesta si llega tarde
export const useConsulta = (consultar, { activo = true } = {}) => {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(activo);
  const [error, setError] = useState(null);
  const turno = useRef(0);

  const pedir = useCallback(async () => {
    const solicitud = ++turno.current;

    if (!activo) {
      setCargando(false);
      return null;
    }

    setCargando(true);
    setError(null);

    try {
      const respuesta = await consultar();
      if (solicitud !== turno.current) return null;

      setDatos(respuesta);
      return respuesta;
    } catch (fallo) {
      if (solicitud === turno.current) setError(fallo);
      return null;
    } finally {
      if (solicitud === turno.current) setCargando(false);
    }
  }, [activo, consultar]);

  useEffect(() => {
    pedir();
    // al desmontar o al cambiar la consulta, la respuesta anterior ya no se usa
    return () => {
      turno.current++;
    };
  }, [pedir]);

  return { datos, cargando, error, recargar: pedir, setDatos };
};
