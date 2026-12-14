import { useCallback } from 'react';
import { fetchRecargas } from '@/infrastructure/services/room.service';
import HistoryModal from './HistoryModal';

export default function RecargaHistorialModal() {
  const id = localStorage.getItem('userId');
  const consultar = useCallback(params => fetchRecargas(id, params), [id]);
  return <HistoryModal consultar={consultar} recargas />;
}
