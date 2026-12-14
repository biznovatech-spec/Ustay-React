import { useCallback, useState } from 'react';
import { getRoomsByPartner } from '@/infrastructure/services/property.service';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';

export const usePromociones = () => {
  const id = useUsuarioId();
  const [filtros, aplicar] = useState({});
  const consultar = useCallback(params => getRoomsByPartner(id, { ...params, vista: 'promociones' }), [id]);
  const pagina = usePaginado(consultar, { porPagina: 6, parametros: filtros, activo: Boolean(id), desplazar: false });
  return { ...pagina, aplicar, filtros, error: pagina.error || !id };
};
