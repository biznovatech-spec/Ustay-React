import { useTranslation } from 'react-i18next';
import { RoomCard } from './RoomCard';
import { muestraDe } from '@/shared/fotos';

// la fila de recomendaciones, con las mismas tarjetas que la ficha publica
export const SimilarRooms = ({ cuartos = [], titulo }) => {
  const { t } = useTranslation();

  if (!cuartos.length) return null;

  return (
    <section className="room-similar">
      <h2>{titulo || t('cuartos.similares')}</h2>
      <div className="room-other-grid">
        {cuartos.slice(0, 3).map((cuarto) => (
          <RoomCard key={cuarto.cuarto_id} cuarto={cuarto} variante="explorar" muestra={muestraDe(cuarto.cuarto_id)} />
        ))}
      </div>
    </section>
  );
};

export default SimilarRooms;
