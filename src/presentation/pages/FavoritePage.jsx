import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/presentation/contexts/AuthContext';
import Favorite from '@/presentation/components/favorite/Favorite';

export default function FavoritePage() {
  const { handleGoogleLogin } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (/[?&](google|error)=/.test(location.search)) {
      handleGoogleLogin();
      window.history.replaceState(null, '', '/favorite');
    }
  }, [location.search, handleGoogleLogin]);

  return <Favorite />;
}
