import { Routes, Route } from 'react-router-dom';
import RoomList from '@/presentation/components/room/RoomList';
import { RoomDetail } from '@/presentation/components/room/RoomDetail';
import CompareRoom from '@/presentation/components/room/CompareRoom';
import { useLocation, useNavigate } from 'react-router-dom';
import { useRoomFlight } from './useRoomFlight';
import { compareRooms } from '@/infrastructure/services/room.service';
import { useState, useEffect, useLayoutEffect, useRef } from 'react';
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
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, [location.search]);

  if (loading) return <CompareSkeleton />;
  return <CompareRoom rooms={rooms} />;
}

export default function RoomSection() {
  const location = useLocation();
  const navigate = useNavigate();
  const { catalog, keepList, remember, returning } = useRoomFlight(location);
  const fadeOnReturn = useRef(false);

  useLayoutEffect(() => {
    if (!fadeOnReturn.current || !/^\/room\/?$/.test(location.pathname)) return;
    fadeOnReturn.current = false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fade = catalog.current?.animate?.([{ opacity: .32 }, { opacity: 1 }],
      { duration: 250, easing: 'ease-out' });
    return () => fade?.cancel();
  }, [location.pathname, catalog]);

  function back(event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!event.target.closest('a.room-back, .room-fallo a.room-link')) return;
    if (!returning) {
      fadeOnReturn.current = true;
      return;
    }
    event.preventDefault();
    navigate(-1);
  }

  return (
    <section className="min-h-screen" onClickCapture={back}>
      {keepList && <div ref={catalog} hidden={returning} onClickCapture={remember}><RoomList /></div>}
      <Routes>
        <Route index element={null} />
        <Route path=":referencia" element={<div className="my-8"><RoomDetail /></div>} />
        <Route path="compare" element={<div className="my-8 mx-auto w-[var(--site-content-width)]"><CompareRoomPage /></div>} />
      </Routes>
    </section>
  );
}
