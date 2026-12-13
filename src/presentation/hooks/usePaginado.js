import { useCallback, useEffect, useState } from 'react';

// pide una pagina al servidor y vuelve a pedirla cuando cambian los filtros
export const usePaginado = (
  consultar,
  { porPagina = 12, parametros = {}, activo = true, desplazar = true } = {}
) => {
  const [pagina, setPagina] = useState(1);
  const [datos, setDatos] = useState(null);
  const [paginacion, setPaginacion] = useState(null);
  const [cargando, setCargando] = useState(activo);
  const [error, setError] = useState(false);

  // se compara el contenido de los filtros, no la identidad del objeto
  const clave = JSON.stringify(parametros);

  // al cambiar los filtros se vuelve a la primera pagina
  useEffect(() => {
    setPagina(1);
  }, [clave]);

  const pedir = useCallback(async () => {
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
      setDatos(respuesta);
      setPaginacion(respuesta?.paginacion || null);
    } catch (fallo) {
      console.error('Error pidiendo la pagina:', fallo);
      setError(true);
    } finally {
      setCargando(false);
    }
  }, [activo, clave, consultar, pagina, porPagina]);

  useEffect(() => {
    let vigente = true;
    pedir().finally(() => vigente);
    return () => {
      vigente = false;
    };
  }, [pedir]);

  // dentro de un modal no se mueve la pagina de fondo
  const irAPagina = useCallback(
    (destino) => {
      setPagina(destino);
      if (desplazar) window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [desplazar]
  );

  return { pagina, irAPagina, datos, paginacion, cargando, error, recargar: pedir };
};
