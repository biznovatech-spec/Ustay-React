import { useTranslation } from 'react-i18next';
import { SettingCard } from './piezas';

// los correos que el servidor manda de verdad; uno nuevo se anota aqui cuando exista
const CORREOS = ['codigos', 'reservas'];

export default function NotificationsProfile() {
  const { t } = useTranslation();

  return (
    <SettingCard titulo={t('notificaciones.titulo')} descripcion={t('notificaciones.nota')}>
      <ul>
        {CORREOS.map((clave) => (
          <li key={clave} className="profile-row">
            <span className="profile-value">{t(`notificaciones.${clave}`)}</span>
            <span className="profile-label">{t(`notificaciones.${clave}Nota`)}</span>
          </li>
        ))}
      </ul>
      <p className="profile-label mt-6">{t('notificaciones.pendiente')}</p>
    </SettingCard>
  );
}
