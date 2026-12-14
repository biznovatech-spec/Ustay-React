import { useCallback, useRef, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y } from 'swiper/modules';
import 'swiper/css';
import { fetchRooms } from '@/infrastructure/services/room.service';
import { usePaginado } from '../hooks/usePaginado';
import RoomCard from './room/RoomCard';

const examples = ['single', 'flat', 'twin', 'studio', 'bedroom', 'shared', 'owner'];

export default function Quarters({ onTotal }) {
  const { t } = useTranslation();
  const gallery = useRef(null);
  const [edges, setEdges] = useState({ first: true, last: false });
  const loadRooms = useCallback(async params => {
    const result = await fetchRooms(params);
    onTotal(result.paginacion.total);
    return result;
  }, [onTotal]);

  const { datos, cargando, error, recargar } = usePaginado(loadRooms, {
    porPagina: 12, parametros: { orden: 'valoracion', direccion: 'desc' }, desplazar: false,
  });

  function updateControls(swiper) {
    setEdges({ first: swiper.isBeginning, last: swiper.isEnd || swiper.isLocked });
  }

  if (error) return <p>{t('portada.error')} <button className="underline" onClick={recargar}>{t('portada.retry')}</button></p>;
  if (cargando) return <div className="stay-gallery-loading animate-pulse" aria-busy="true" />;
  if (!datos?.cuartos?.length) return <p>{t('portada.empty')}</p>;

  return <>
    <Swiper
      className="stay-gallery"
      modules={[A11y]}
      slidesPerView="auto"
      spaceBetween={24}
      grabCursor
      onSwiper={swiper => {
        gallery.current = swiper;
        updateControls(swiper);
      }}
      onSlideChange={updateControls}
      onResize={updateControls}
    >
      {datos.cuartos.map((room, index) => (
        <SwiperSlide key={room.cuarto_id}>
          <RoomCard muestra={examples[index % examples.length]} cuarto={room} variante="portada"/>
        </SwiperSlide>
      ))}
    </Swiper>
    <div className="stay-listings-pagination">
      <button aria-label={t('portada.prev')} disabled={edges.first} onClick={() => gallery.current.slidePrev()}><FiChevronLeft/></button>
      <button aria-label={t('portada.next')} disabled={edges.last} onClick={() => gallery.current.slideNext()}><FiChevronRight/></button>
    </div>
  </>;
}
