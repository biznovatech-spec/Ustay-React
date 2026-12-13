import { FaHome } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';

const menuItems = [
  { name: 'Dashboard', to: '/IMS/dashboard', color: '#4B0082' },
  { name: 'Propiedad', to: '/IMS/property', color: '#FF7F00' },
  { name: 'Cuartos', to: '/IMS/room', color: '#C71585' },
  { name: 'Promociones', to: '/IMS/promotion', color: '#FFD700' },
  { name: 'Seguridad', to: '/IMS/security', color: '#00BFFF' },
  { name: 'Soporte', to: '/IMS/support', color: '#9ACD32' },
];

export default function NavBar() {
  const location = useLocation();

  return (
    <nav className="mx-auto grid grid-cols-3 md:flex max-w-7xl overflow-x-auto bg-white px-3 sm:px-8">
      {menuItems.map(({ name, to, color }) => {
        const isActive = location.pathname === to || location.pathname.startsWith(to + '/') || (location.pathname === '/IMS' && to.endsWith('dashboard'));
        return (
          <Link
            key={name}
            to={to}
            aria-current={isActive ? 'page' : undefined}
            style={{ borderColor: color }}
            className="flex min-w-0 flex-1 items-center justify-center gap-2 border-b-4 px-1 py-3 text-xs sm:text-sm font-semibold text-gray-900 hover:bg-gray-50 aria-[current=page]:bg-gray-100 aria-[current=page]:font-bold"
          >
            {to.endsWith('dashboard') && <FaHome style={{ color }} />}
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
