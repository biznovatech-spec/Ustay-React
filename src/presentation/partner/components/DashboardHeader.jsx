import { Link } from 'react-router-dom';
import { IconLogo } from '@/presentation/assets/icons/icon-logo';
import { Avatar } from '@/presentation/components/common/Avatar';
import { useAuth } from '@/presentation/contexts/AuthContext';

export default function DashboardHeader() {
  const { user } = useAuth();
  return (
    <header className="bg-secondary text-white">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-12">
        <Link to="/home" aria-label="Ir a vista de usuario" className="flex items-center text-3xl font-medium">
          <IconLogo className="size-10" />Stay
        </Link>
        <Link to="/profile/information" className="flex min-w-0 items-center gap-3 text-sm font-semibold">
          <span className="truncate">{[user?.nombre, user?.apellido_pa].filter(Boolean).join(' ') || 'Mi perfil'}</span>
          <Avatar tamano="sm" nombre={user?.nombre || ''} apellido={user?.apellido_pa || ''}
            foto={user?.foto || user?.google_foto} className="shrink-0 ring-2 ring-white" />
        </Link>
      </div>
    </header>
  );
}
