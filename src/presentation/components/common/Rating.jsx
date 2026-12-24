import { FiStar } from 'react-icons/fi';

// valoracion de 0 a 5: con numero al lado o con las cinco estrellas
export const Rating = ({ valor = 0, estrellas = false, className = '' }) => {
  const puntaje = Math.round(Number(valor) || 0);

  if (!estrellas) {
    return (
      <span className={`flex items-center gap-1 ${className}`}>
        <span>{valor}</span>
        <FiStar fill="currentColor" className="text-yellow-400" />
      </span>
    );
  }

  return (
    <span className={`flex items-center text-yellow-400 ${className}`} aria-label={`${puntaje} de 5`}>
      {Array.from({ length: 5 }).map((_, i) =>
        i < puntaje ? <FiStar fill="currentColor" key={i} /> : <FiStar key={i} />
      )}
    </span>
  );
};

export default Rating;
