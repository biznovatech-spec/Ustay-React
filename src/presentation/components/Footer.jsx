import { useTranslation } from 'react-i18next';
import {
  FiBookOpen, FiChevronDown, FiClock, FiHelpCircle,
  FiMail, FiMap, FiPhone, FiShield,
} from 'react-icons/fi';
import { IconLogo } from '@/presentation/assets/icons/icon-logo';
import { CONTACTO, enlaceCorreo, enlaceTelefono } from '@/shared/contacto';
import './footer.css';

const acceso = [
  ['inicio', '/home'], ['cuartos', '/room'], ['encuentra', '/encuentra-por-mi'], ['nosotros', '/nosotros'],
  ['partner', '/ascendPartner'], ['contacto', '/contact'],
];
const ayuda = [
  ['faq', '/faq', FiHelpCircle],
  ['seguridad', '/safety', FiShield],
  ['mapa', '/sitemap', FiMap],
];
const legal = [
  ['terminos', '/legal/terms'], ['privacidad', '/legal/privacy'], ['cookies', '/legal/cookies'],
  ['condiciones', '/legal/partner-terms'], ['publicidad', '/legal/advertising'],
  ['reservas', '/legal/reservations'], ['pagos', '/legal/payments'], ['reembolsos', '/legal/refunds'],
];

function Enlaces({ items }) {
  const { t } = useTranslation();
  return (
    <ul>
      {items.map(([clave, ruta]) => (
        <li key={clave}><a href={ruta}>{t('pie.' + clave)}</a></li>
      ))}
    </ul>
  );
}

export default function Footer({ className = '' }) {
  const { t } = useTranslation();
  return (
    <footer className={`vive-footer ${className}`}>
      <div className="vive-footer-inner">
        <div className="vive-footer-main">
          <nav aria-label={t('pie.enlaces')}>
            <h2>{t('pie.enlaces')}</h2>
            <Enlaces items={acceso} />
          </nav>
          <div className="vive-footer-brand">
            <a href="/home"><IconLogo full className="w-24" /></a>
            <p>{t('pie.lema')}</p>
            <div className="vive-footer-shortcuts">
              {ayuda.map(([clave, ruta, Icon]) => (
                <a key={clave} href={ruta} aria-label={t('pie.' + clave)} title={t('pie.' + clave)}>
                  <Icon aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          <section className="vive-footer-contact">
            <h2>{t('pie.contacto')}</h2>
            <address>
              <a href={enlaceCorreo()}><FiMail aria-hidden="true" />{CONTACTO.correo}</a>
              <a href={enlaceTelefono}><FiPhone aria-hidden="true" />{CONTACTO.telefono}</a>
            </address>
            <div className="vive-footer-hours">
              <FiClock aria-hidden="true" />
              <p><strong>{t('pie.horario')}</strong>{t('pie.semana')}</p>
            </div>
          </section>
        </div>
        <div className="vive-footer-bottom">
          <p>{t('pie.derechos', { year: new Date().getFullYear() })}</p>
          <details>
            <summary>{t('pie.legal')}<FiChevronDown aria-hidden="true" /></summary>
            <Enlaces items={legal} />
          </details>
          <a href="/complaints"><FiBookOpen aria-hidden="true" />{t('pie.reclamaciones')}</a>
          <p className="vive-footer-credit">{t('pie.desarrollo')}
            <strong>
              <svg aria-hidden="true" viewBox="0 0 28 20" className="h-4 w-5" fill="currentColor">
                <path d="M2 16v-4a9 9 0 0 1 9-9 10 10 0 0 0-4 8v5a2.5 2.5 0 0 1-5 0Zm24 0v-4a9 9 0 0 0-9-9 10 10 0 0 1 4 8v5a2.5 2.5 0 0 0 5 0ZM11 16v-5c0-3 1-5 3-7 2 2 3 4 3 7v5a3 3 0 0 1-6 0Z"/>
                <circle cx="24" cy="3" r="2"/>
              </svg>
              M3Biznovatech
            </strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
