import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiStar } from 'react-icons/fi';

const NOTAS = [1, 2, 3, 4, 5];

// cinco estrellas que se pueden pulsar: la nota se guarda al soltar
export const EstrellasEditables = ({ valor = 0, onCambio }) => {
  const { t } = useTranslation();
  const [encima, setEncima] = useState(0);
  const marcadas = encima || valor;

  return (
    <div className="flex gap-1" onMouseLeave={() => setEncima(0)}>
      {NOTAS.map((nota) => (
        <button
          key={nota}
          type="button"
          onClick={() => onCambio?.(nota)}
          onMouseEnter={() => setEncima(nota)}
          aria-label={t('cuartos.puntuar', { valor: nota })}
          aria-pressed={valor === nota}
          className="transition-transform hover:scale-110"
        >
          <FiStar fill="currentColor" className={nota <= marcadas ? 'text-primary' : 'text-gray-300'} />
        </button>
      ))}
    </div>
  );
};

export default EstrellasEditables;
