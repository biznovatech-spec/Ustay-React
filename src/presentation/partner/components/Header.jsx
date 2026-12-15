import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FiArrowUpRight, FiMenu, FiX } from 'react-icons/fi';
import { IconLogo } from '@/presentation/assets/icons/icon-logo';
import { Avatar } from '@/presentation/components/common/Avatar';
import { useAuth } from '@/presentation/contexts/AuthContext';
import '../ims.css';

const DEL_PARTNER = [
  ['/IMS/dashboard', 'Dashboard'],
  ['/IMS/property', 'Propiedad'],
  ['/IMS/room', 'Cuartos'],
  ['/IMS/promotion', 'Promociones'],
  ['/IMS/security', 'Seguridad'],
  ['/IMS/support', 'Soporte'],
];

// la cabecera del panel, igual para partner, administrador e inspector
export default function ImsHeader({ rol = 'Partner', inicio = '/IMS/dashboard', enlaces = DEL_PARTNER }) {
  const { user } = useAuth();
  const [desplegado, desplegar] = useState(false);

  return (
    <header className="ims-barra">
      <div className="ims-barra-fila">
        <Link to={inicio} className="ims-barra-marca">
          <IconLogo className="ims-barra-logo" color="#211f1c" />
          <span>IMS</span>
          <small>{rol}</small>
        </Link>

        <nav className={'ims-barra-menu' + (desplegado ? ' ims-barra-abierto' : '')} aria-label="Secciones del panel">
          {enlaces.map(([ruta, titulo]) => (
            <NavLink
              key={ruta}
              to={ruta}
              onClick={() => desplegar(false)}
              className={({ isActive }) => (isActive ? 'ims-activo' : undefined)}
            >
              {titulo}
            </NavLink>
          ))}
        </nav>

        <div className="ims-barra-cuenta">
          <Link to="/home" className="ims-barra-salir">
            Vista de usuario
            <FiArrowUpRight aria-hidden />
          </Link>
          <Link to="/profile/information" className="ims-barra-yo" title={user?.nombre || 'Mi perfil'}>
            <Avatar nombre={user?.nombre || ''} apellido={user?.apellido_pa || ''} foto={user?.foto || user?.google_foto} />
          </Link>
          <button type="button" className="ims-barra-hamburguesa" aria-expanded={desplegado}
            aria-label={desplegado ? 'Cerrar menú' : 'Abrir menú'} onClick={() => desplegar(!desplegado)}>
            {desplegado ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
