import { useCallback, useEffect, useRef, useState } from 'react';

// dice que algo salio bien durante un momento y vuelve solo a su sitio.
// el valor sirve para saber cual, cuando hay varios botones iguales
export const useHecho = (dura = 2200) => {
  const [hecho, marcar] = useState(null);
  const reloj = useRef(null);
  useEffect(() => () => clearTimeout(reloj.current), []);
  const celebrar = useCallback((valor = true) => {
    clearTimeout(reloj.current);
    marcar(valor);
    reloj.current = setTimeout(() => marcar(null), dura);
  }, [dura]);
  return [hecho, celebrar];
};
