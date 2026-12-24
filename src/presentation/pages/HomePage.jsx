import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/presentation/contexts/AuthContext';
import HomeSection from '@/presentation/sections/HomeSection';
import { HomeSkeleton } from '@/presentation/components/common/skeleton';

export default function HomePage() {
  const { handleGoogleLogin, user, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (/[?&](google|error)=/.test(location.search)) {
      handleGoogleLogin().finally(() => {
        window.history.replaceState(null, '', '/home');
      });
    }
  }, [location.search, handleGoogleLogin]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1">
          <HomeSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <HomeSection user={user || null} />
      </main>
    </div>
  );
}
