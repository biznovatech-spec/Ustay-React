import { useLayoutEffect } from 'react';
import { useNavigationType } from 'react-router-dom';

// al entrar por un enlace la pagina empieza arriba; al volver atras, el navegador recupera el sitio
export const useArriba = (activo = true) => {
  const llegada = useNavigationType();
  useLayoutEffect(() => {
    if (activo && llegada !== 'POP') window.scrollTo(0, 0);
  }, [activo, llegada]);
};
