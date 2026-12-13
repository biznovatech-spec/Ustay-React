import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import { fetchRooms } from '@/infrastructure/services/room.service';
import { RoomCard } from '@/presentation/components/room/RoomCard';
import { CarrouselSkeleton } from '@/presentation/components/common/skeleton';

const POR_PAGINA = 10;

// la fila de la portada: los mismos cuartos y la misma tarjeta que el buscador
const Carrousel = ({ filtros = {} }) => {
  const { t } = useTranslation();
  const [cuartos, setCuartos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const clave = JSON.stringify(filtros);

  useEffect(() => {
    let vigente = true;
    setCargando(true);

    fetchRooms({ ...JSON.parse(clave), porPagina: POR_PAGINA })
      .then((datos) => vigente && setCuartos(datos.cuartos || []))
      .catch((error) => console.error('Error pidiendo los cuartos:', error))
      .finally(() => vigente && setCargando(false));

    return () => {
      vigente = false;
    };
  }, [clave]);

  if (cargando) return <CarrouselSkeleton />;
  if (!cuartos.length) return <p className="text-center text-gray-500">{t('cuartos.vacio')}</p>;

  return (
    <div className="relative max-w-7xl py-8">
      <Swiper
        spaceBetween={16}
        slidesPerView="auto"
        grabCursor
        modules={[Pagination, Navigation, Autoplay]}
        className="!overflow-visible"
      >
        {cuartos.map((cuarto) => (
          <SwiperSlide key={cuarto.cuarto_id} style={{ width: '18rem' }}>
            <RoomCard cuarto={cuarto} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default Carrousel;
