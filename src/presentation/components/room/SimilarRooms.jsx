import { useTranslation } from 'react-i18next';
import { RoomCard } from './RoomCard';

// la fila de recomendaciones que comparten el detalle publico y el del partner
export const SimilarRooms = ({ cuartos = [], titulo }) => {
  const { t } = useTranslation();

  if (!cuartos.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 md:px-8">
      <h2 className="my-6 text-2xl font-semibold text-secondary">
        {titulo || t('cuartos.similares')}
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {cuartos.map((cuarto) => (
          <RoomCard key={cuarto.cuarto_id} cuarto={cuarto} variante="fila" />
        ))}
      </div>
    </section>
  );
};

export default SimilarRooms;
