import { Outlet } from 'react-router-dom';
import ProfileNav from '../components/profile/ProfileNav';

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50 pb-16 pt-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 lg:flex-row lg:px-8">
        <aside className="w-full lg:w-64 lg:shrink-0">
          <div className="lg:sticky lg:top-24">
            <ProfileNav />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
