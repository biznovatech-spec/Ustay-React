import { useCallback, useEffect, useState } from 'react';
import { getRoomsByPartner, getPartnerRoomFilters } from '@/infrastructure/services/property.service';
import { usePaginado } from '@/presentation/hooks/usePaginado';

const POR_PAGINA = 6;
const FILTROS_VACIOS = { propiedad: '', piso: '', numero: '', promocion: '' };

// los cuartos del partner: el servidor filtra y pagina, aqui solo se guarda lo elegido
export const usePromociones = () => {
  const partnerId = localStorage.getItem('userId');
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [aplicados, setAplicados] = useState(FILTROS_VACIOS);
  const [opciones, setOpciones] = useState(null);

  useEffect(() => {
    if (!partnerId) return;
    getPartnerRoomFilters(partnerId)
      .then(setOpciones)
      .catch(() => setOpciones(null));
  }, [partnerId]);

  const consultar = useCallback(
    (parametros) => getRoomsByPartner(partnerId, parametros),
    [partnerId]
  );

  const pagina = usePaginado(consultar, {
    porPagina: POR_PAGINA,
    parametros: aplicados,
    activo: Boolean(partnerId),
  });

  return {
    ...pagina,
    visibles: pagina.datos?.cuartos || [],
    filtros,
    opciones,
    cambiarFiltro: (campo, valor) => setFiltros((previos) => ({ ...previos, [campo]: valor })),
    aplicarFiltros: () => setAplicados(filtros),
  };
};
