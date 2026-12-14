import { Link } from 'react-router-dom';
import { FiArrowUpRight } from 'react-icons/fi';
import { IconLogo } from '@/presentation/assets/icons/icon-logo';

export default function Header() {
  return (
    <header className="bg-secondary text-white shadow-sm">
      <div className="flex h-18 items-center justify-between gap-3 px-4 sm:px-14">
        <Link to="/IMS/dashboard" aria-label="Dashboard IMS"
          className="flex shrink-0 items-center gap-1 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4">
          <IconLogo className="size-9 sm:size-12" />
          <span className="font-logo text-2xl leading-none sm:text-4xl">IMS</span>
        </Link>
        <Link to="/home"
          className="inline-flex items-center gap-2 rounded-md border border-white px-3 py-2 text-xs font-medium transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 sm:px-4 sm:text-base">
          Ir a vista de usuario
          <FiArrowUpRight aria-hidden="true" className="hidden sm:block" />
        </Link>
      </div>
    </header>
  );
}
