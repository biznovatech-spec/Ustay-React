import { FaHome } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';
import '../ims.css';

const menuItems = [
  { name: 'Dashboard', to: '/IMS/dashboard' },
  { name: 'Propiedad', to: '/IMS/property' },
  { name: 'Cuartos', to: '/IMS/room' },
  { name: 'Promociones', to: '/IMS/promotion' },
  { name: 'Seguridad', to: '/IMS/security' },
  { name: 'Soporte', to: '/IMS/support' },
];

export default function NavBar() {
  const location = useLocation();

  return (
    <nav className="ims-nav">
      {menuItems.map(({ name, to }) => {
        const isActive = location.pathname === to || location.pathname.startsWith(to + '/') || (location.pathname === '/IMS' && to.endsWith('dashboard'));
        return (
          <Link key={name} to={to} aria-current={isActive ? 'page' : undefined}>
            {to.endsWith('dashboard') && <FaHome />}
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
