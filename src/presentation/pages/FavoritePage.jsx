import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { FavoriteSection } from '@/presentation/sections/FavoriteSection';

export default function FavoritePage() {
  const { handleGoogleLogin, user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (/[?&](google|error)=/.test(location.search)) {
      handleGoogleLogin();
      window.history.replaceState(null, '', '/favorite');
    }
  }, [location.search, handleGoogleLogin]);

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <FavoriteSection user={user || null} />
      </main>
    </div>
  );
}
