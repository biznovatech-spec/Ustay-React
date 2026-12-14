import { useCallback } from 'react';
import { fetchRecargas } from '@/infrastructure/services/room.service';
import HistoryModal from './HistoryModal';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';

export default function RecargaHistorialModal() {
  const id = useUsuarioId();
  const consultar = useCallback(params => fetchRecargas(id, params), [id]);
  return <HistoryModal consultar={consultar} recargas />;
}
