import { useTranslation } from 'react-i18next';
import { FiStar } from 'react-icons/fi';

// valoracion de 0 a 5: con numero al lado o con las cinco estrellas.
// total dice en cuantas reseñas se apoya; con cero no se enseña una nota que nadie puso
export const Rating = ({ valor = 0, total, estrellas = false, className = '' }) => {
  const { t } = useTranslation();
  const puntaje = Math.round(Number(valor) || 0);

  if (!estrellas) {
    if (total === 0) return null;
    return (
      <span className={`flex items-center gap-1 ${className}`}>
        <span>{valor}</span>
        <FiStar fill="currentColor" className="text-yellow-400" aria-hidden />
        {total > 0 && <>
          <span aria-hidden="true">({total})</span>
          <span className="sr-only">{t('confianza.resenas', { count: total })}</span>
        </>}
      </span>
    );
  }

  return (
    <span className={`flex items-center text-yellow-400 ${className}`} aria-label={t('comun.deCinco', { puntaje })}>
      {Array.from({ length: 5 }).map((_, i) =>
        i < puntaje ? <FiStar fill="currentColor" key={i} /> : <FiStar key={i} />
      )}
    </span>
  );
};

export default Rating;
