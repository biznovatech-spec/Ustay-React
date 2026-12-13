import { useEffect, useState } from 'react';

// espera a que el usuario deje de escribir para no pedir una pagina por tecla
export const useDebounce = (valor, espera = 400) => {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const id = setTimeout(() => setRetrasado(valor), espera);
    return () => clearTimeout(id);
  }, [valor, espera]);

  return retrasado;
};
