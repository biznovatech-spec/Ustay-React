import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { FOTO_POR_DEFECTO } from '@/shared/fotos';

const urlDe = (foto) => foto?.url_imagen || foto?.foto || foto || FOTO_POR_DEFECTO;

// la tira de fotos del cuarto: tres a la vista en pantalla ancha, una en el movil
const ImageGallery = ({ images = [] }) => {
  const { t } = useTranslation();
  const tira = useRef(null);

  const desplazar = (hacia) => {
    const ancho = tira.current?.clientWidth || 0;
    tira.current?.scrollBy({ left: hacia === 'izquierda' ? -ancho / 3 : ancho / 3, behavior: 'smooth' });
  };

  if (!images.length) {
    return <img src={FOTO_POR_DEFECTO} alt="" className="h-full w-full object-cover" />;
  }

  return (
    <div className="relative h-full w-full">
      <div
        ref={tira}
        className="scrollbar-hide flex h-full cursor-grab gap-1 overflow-x-auto active:cursor-grabbing"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {images.map((foto, i) => (
          <img
            key={urlDe(foto)}
            src={urlDe(foto)}
            alt={t('cuartos.foto', { numero: i + 1 })}
            style={{ scrollSnapAlign: 'start' }}
            className="h-full w-full flex-shrink-0 object-cover md:w-1/2 lg:w-1/3"
          />
        ))}
      </div>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => desplazar('izquierda')}
            aria-label={t('cuartos.fotoAnterior')}
            className="absolute top-1/2 left-2 -translate-y-1/2 bg-secondary/80 p-2 text-white transition hover:bg-secondary"
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => desplazar('derecha')}
            aria-label={t('cuartos.fotoSiguiente')}
            className="absolute top-1/2 right-2 -translate-y-1/2 bg-secondary/80 p-2 text-white transition hover:bg-secondary"
          >
            <FaChevronRight />
          </button>
        </>
      )}
    </div>
  );
};

export default ImageGallery;
