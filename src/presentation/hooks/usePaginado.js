import { useCallback, useEffect, useRef, useState } from 'react';

// pide una pagina al servidor y vuelve a pedirla cuando cambian los filtros
export const usePaginado = (
  consultar,
  { porPagina = 12, parametros = {}, activo = true, desplazar = true } = {}
) => {
  const [posicion, mover] = useState(null);
  const turno = useRef(0);
  const [datos, setDatos] = useState(null);
  const [paginacion, setPaginacion] = useState(null);
  const [cargando, setCargando] = useState(activo);
  const [error, setError] = useState(false);

  // se compara el contenido de los filtros, no la identidad del objeto
  const clave = JSON.stringify(parametros);

  if (posicion && posicion.clave !== clave) mover(null);
  const pagina = posicion?.clave === clave ? posicion.pagina : 1;
  const setPagina = useCallback(destino => mover({ clave, pagina: destino }), [clave]);

  const pedir = useCallback(async () => {
    const solicitud = ++turno.current;
    if (!activo) {
      setCargando(false);
      return;
    }

    setCargando(true);
    setError(false);

    try {
      const respuesta = await consultar({
        ...JSON.parse(clave),
        pagina,
        porPagina,
      });
      if (solicitud !== turno.current) return;
      const ultima = respuesta?.paginacion?.totalPaginas;
      if (ultima && pagina > ultima) {
        setPagina(ultima);
        return;
      }
      setDatos(respuesta);
      setPaginacion(respuesta?.paginacion || null);
    } catch (fallo) {
      if (solicitud !== turno.current) return;
      console.error('Error pidiendo la pagina:', fallo);
      setError(true);
    } finally {
      if (solicitud === turno.current) setCargando(false);
    }
  }, [activo, clave, consultar, pagina, porPagina, setPagina]);

  useEffect(() => {
    pedir();
    return () => {
      turno.current++;
    };
  }, [pedir]);

  // dentro de un modal no se mueve la pagina de fondo
  const irAPagina = useCallback(
    (destino) => {
      setPagina(destino);
      if (desplazar) window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [desplazar, setPagina]
  );

  return { pagina, irAPagina, datos, paginacion, cargando, error, recargar: pedir };
};
