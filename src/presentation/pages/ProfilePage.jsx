import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ProfileNav from '../components/profile/ProfileNav';
import '../components/profile/profile.css';

export default function ProfilePage() {
  const { pathname } = useLocation();

  // cambiar de apartado deja la pagina donde estaba: hay que subirla
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return (
    <div className="profile-page">
      <aside className="profile-aside">
        <ProfileNav />
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
