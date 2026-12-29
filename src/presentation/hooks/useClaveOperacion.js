import { useCallback, useRef } from 'react';

// reintentar lo mismo repite la clave y el servidor no lo registra dos veces; otros datos, otra clave.
// la vuelta distingue dos operaciones iguales hechas a proposito una tras otra
export const useClaveOperacion = () => {
  const intento = useRef({});
  return useCallback((datos, vuelta = 0) => {
    const contenido = JSON.stringify([datos, vuelta]);
    if (intento.current.contenido !== contenido) {
      intento.current = { contenido, clave: crypto.randomUUID() };
    }
    return { ...datos, clave: intento.current.clave };
  }, []);
};
