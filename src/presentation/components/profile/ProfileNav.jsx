import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CiLocationArrow1 } from 'react-icons/ci';
import { FaRegUser } from 'react-icons/fa';
import { GoShieldCheck } from 'react-icons/go';
import { IoIosHelpCircleOutline, IoIosNotificationsOutline } from 'react-icons/io';
import { TbWorld } from 'react-icons/tb';
import { MdOutlineFactCheck } from 'react-icons/md';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { ROLES } from '@/shared/roles';

const CUENTA = [
  { icono: FaRegUser, clave: 'informacion', to: 'information' },
  { icono: GoShieldCheck, clave: 'seguridad', to: 'security' },
  { icono: IoIosNotificationsOutline, clave: 'notificaciones', to: 'notifications' },
  { icono: TbWorld, clave: 'idioma', to: 'language' },
];

const enlace = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
    isActive ? 'bg-primary/10 font-medium text-primary' : 'text-gray-700 hover:bg-gray-100'
  }`;

export default function ProfileNav() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const rol = user?.rol_id;

  // quien ya publica o quien revisa no necesita pedirlo
  const ayuda = [
    rol !== ROLES.PARTNER &&
      rol !== ROLES.ADMINISTRADOR && {
        icono: CiLocationArrow1,
        clave: 'solicitarPartner',
        to: 'request-partner',
      },
    rol === ROLES.ADMINISTRADOR && {
      icono: MdOutlineFactCheck,
      clave: 'solicitudes',
      to: 'partner-requests',
    },
    { icono: IoIosHelpCircleOutline, clave: 'ayuda', to: 'help-center' },
  ].filter(Boolean);

  const Grupo = ({ items }) => (
    <div className="space-y-1">
      {items.map(({ icono: Icono, clave, to }) => (
        <NavLink key={to} to={to} className={enlace}>
          <Icono className="shrink-0 text-lg" />
          <span>{t(`perfil.nav.${clave}`)}</span>
        </NavLink>
      ))}
    </div>
  );

  return (
    <nav className="space-y-4" aria-label={t('perfil.navAria')}>
      <h1 className="px-3 text-lg font-bold text-secondary">{t('perfil.configuracion')}</h1>
      <Grupo items={CUENTA} />
      <hr className="border-gray-200" />
      {rol === ROLES.INSPECTOR && (
        <NavLink to="inspecciones" className={enlace}><MdOutlineFactCheck /> Verificar propiedades</NavLink>
      )}
      <Grupo items={ayuda} />
    </nav>
  );
}
