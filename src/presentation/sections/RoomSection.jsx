import { Routes, Route } from 'react-router-dom';
import RoomList from '@/presentation/components/room/RoomList';
import { RoomDetail } from '@/presentation/components/room/RoomDetail';
import CompareRoom from '@/presentation/components/room/CompareRoom';
import { useLocation } from 'react-router-dom';
import { compareRooms } from '@/infrastructure/services/room.service';
import { useState, useEffect } from 'react';
import { CompareSkeleton } from '@/presentation/components/common/skeleton';

function CompareRoomPage() {
  const location = useLocation();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ids = params.get('ids')?.split(',').map(id => id.trim()).filter(Boolean) || [];
    if (ids.length === 0) {
      setRooms([]);
      setLoading(false);
      return;
    }
    // una sola peticion trae todos los cuartos que se comparan
    setLoading(true);
    compareRooms(ids)
      .then(data => setRooms(data.cuartos || []))
      .catch(err => {
        console.error('Error al cargar cuartos para comparar:', err);
        setRooms([]);
      })
      .finally(() => setLoading(false));
  }, [location.search]);

  if (loading) return <CompareSkeleton />;
  return <CompareRoom rooms={rooms} />;
}

export default function RoomSection() {
  return (
    <section className="min-h-screen my-8 px-4 md:px-8">
      <Routes>
        <Route index element={<RoomList />} />
        <Route path=":referencia" element={<RoomDetail />} />
        <Route path="compare" element={<CompareRoomPage />} />
      </Routes>
    </section>
  );
}
