import { useTranslation } from 'react-i18next';
import { FiCalendar, FiClock, FiHeart } from 'react-icons/fi';
import { IconoVerificada } from '@/presentation/assets/icons/marca';
import { regionActiva } from '@/i18n';
import { diaLargo } from '@/shared/fechas';

const DIA = 1440;

// cuanto suele tardar en contestar, redondeado: la cifra exacta diria mas de lo que se sabe
const respuesta = (minutos, t) => {
  if (minutos >= DIA) return t('confianza.respondeDias');
  return minutos < 60 ? t('confianza.respondePronto') : t('confianza.respondeHoras', { count: Math.round(minutos / 60) });
};

export function DatosPropietario({ partner }) {
  const { t } = useTranslation();
  const { desde, respuesta_minutos: minutos } = partner ?? {};
  if (!desde && minutos == null) return null;
  return <ul className="host-datos">
    {desde && <li><FiCalendar aria-hidden />{t('confianza.desde', { anio: desde })}</li>}
    {minutos != null && <li><FiClock aria-hidden />{respuesta(minutos, t)}</li>}
  </ul>;
}

export function CasaVerificada({ fecha }) {
  const { t } = useTranslation();
  if (!fecha) return null;
  return <p className="casa-verificada"><IconoVerificada />{t('confianza.verificada', { fecha: diaLargo(fecha, regionActiva()) })}</p>;
}

export function Guardados({ total }) {
  const { t } = useTranslation();
  if (!total) return null;
  return <p className="room-guardados"><FiHeart aria-hidden />{t('confianza.guardados', { count: total })}</p>;
}

// de donde sale el promedio: cuantas reseñas hay de cada nota
export function ResumenResenas({ resumen, total }) {
  const { t } = useTranslation();
  if (!resumen || !total) return null;
  const promedio = new Intl.NumberFormat(regionActiva(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(resumen.promedio);
  return <div className="resenas-resumen">
    <p><strong>{promedio}</strong><span>{t('confianza.resenas', { count: total })}</span></p>
    <ul>{resumen.estrellas.map((cantidad, i) => <li key={i}>
      <span className="sr-only">{t('confianza.reparto', { estrellas: 5 - i, cantidad })}</span>
      <span aria-hidden="true">{5 - i}</span>
      <span aria-hidden="true" className="resenas-barra"><span style={{ width: (cantidad / total) * 100 + '%' }} /></span>
      <span aria-hidden="true">{cantidad}</span>
    </li>)}</ul>
  </div>;
}
