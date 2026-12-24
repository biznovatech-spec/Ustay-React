import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/presentation/contexts/AuthContext';
import HomeSection from '@/presentation/sections/HomeSection';

export default function HomePage() {
  const { handleGoogleLogin } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (/[?&](google|error)=/.test(location.search)) {
      handleGoogleLogin().finally(() => {
        window.history.replaceState(null, '', '/home');
      });
    }
  }, [location.search, handleGoogleLogin]);

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <HomeSection />
      </main>
    </div>
  );
}
