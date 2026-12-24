import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaWhatsapp } from 'react-icons/fa';
import { FiBookOpen, FiClock, FiMail } from 'react-icons/fi';
import { CONTACTO, enlaceCorreo, enlaceWhatsApp } from '@/shared/contacto';

// por donde se habla con Viveaca, igual en Ayuda y en Nosotros
export default function CanalesContacto() {
  const { t } = useTranslation();
  return (
    <ul className="canales">
      <li>
        <a href={enlaceCorreo()}>
          <FiMail aria-hidden /><span>{t('contacto.correo')}</span><strong>{CONTACTO.correo}</strong>
        </a>
      </li>
      <li>
        <a href={enlaceWhatsApp(CONTACTO.telefono)} target="_blank" rel="noopener noreferrer">
          <FaWhatsapp aria-hidden /><span>{t('contacto.whatsapp')}</span><strong>{CONTACTO.telefono}</strong>
        </a>
      </li>
      <li>
        <div><FiClock aria-hidden /><span>{t('contacto.horario')}</span><strong>{t('pie.semana')}</strong></div>
      </li>
      <li>
        <Link to="/complaints">
          <FiBookOpen aria-hidden /><span>{t('contacto.reclamoNota')}</span><strong>{t('contacto.reclamo')}</strong>
        </Link>
      </li>
    </ul>
  );
}
