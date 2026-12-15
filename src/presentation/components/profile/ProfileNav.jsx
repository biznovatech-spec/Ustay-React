import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CiLocationArrow1 } from 'react-icons/ci';
import { FaRegUser } from 'react-icons/fa';
import { GoShieldCheck } from 'react-icons/go';
import { IoIosHelpCircleOutline, IoIosNotificationsOutline } from 'react-icons/io';
import { TbWorld } from 'react-icons/tb';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { ROLES } from '@/shared/roles';

const CUENTA = [
  { icono: FaRegUser, clave: 'informacion', to: 'information' },
  { icono: GoShieldCheck, clave: 'seguridad', to: 'security' },
  { icono: IoIosNotificationsOutline, clave: 'notificaciones', to: 'notifications' },
  { icono: TbWorld, clave: 'idioma', to: 'language' },
];

// el estilo vive en profile.css: aqui solo se marca cual esta abierto
const Grupo = ({ items, t }) => (
  <div className="profile-group">
    {items.map(({ icono: Icono, clave, to }) => (
      <NavLink key={to} to={to}>
        <Icono />
        <span>{t(`perfil.nav.${clave}`)}</span>
      </NavLink>
    ))}
  </div>
);

export default function ProfileNav() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const rol = user?.rol_id;

  // quien ya publica o quien revisa no necesita pedirlo
  const ayuda = [
    rol === ROLES.USUARIO && {
        icono: CiLocationArrow1,
        clave: 'solicitarPartner',
        to: 'request-partner',
      },
    { icono: IoIosHelpCircleOutline, clave: 'ayuda', to: 'help-center' },
  ].filter(Boolean);

  return (
    <nav aria-label={t('perfil.navAria')}>
      <h1>{t('perfil.configuracion')}</h1>
      <Grupo items={CUENTA} t={t} />
      <hr />
      <Grupo items={ayuda} t={t} />
    </nav>
  );
}
