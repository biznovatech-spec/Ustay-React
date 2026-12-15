import { Outlet } from 'react-router-dom';
import ProfileNav from '../components/profile/ProfileNav';
import '../components/profile/profile.css';

export default function ProfilePage() {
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
