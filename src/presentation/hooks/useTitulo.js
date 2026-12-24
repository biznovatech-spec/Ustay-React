import { useEffect } from 'react';

// el nombre de la pagina en la pestaña y en el historial; sin texto se queda el que habia
export const useTitulo = (texto) => {
  useEffect(() => { if (texto) document.title = `${texto} · Viveaca`; }, [texto]);
};
