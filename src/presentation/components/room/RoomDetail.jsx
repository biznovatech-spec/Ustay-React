import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import 'swiper/css';
import Alert from '@/presentation/components/common/Alert';
import ImageGallery from '../common/ImageCarousel';
import { RoomDetailSkeleton } from '@/presentation/components/common/skeleton';
import { SimilarRooms } from './SimilarRooms';
import { useDetalleCuarto } from './room-detail/useDetalleCuarto';
import {
  Encabezado,
  Specs,
  InformacionAdicional,
  Servicios,
  Ubicacion,
  Reglas,
  PanelPrecio,
} from './room-detail/secciones';

export const RoomDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const {
    cuarto,
    similares,
    cargando,
    aviso,
    resena,
    esFavorito,
    limpiarAviso,
    marcarFavorito,
    compartir,
    puntuar,
  } = useDetalleCuarto(id);

  if (cargando) return <RoomDetailSkeleton />;
  if (!cuarto) {
    return <p className="py-20 text-center text-gray-500">{t('cuartos.noEncontrado')}</p>;
  }

  return (
    <div className="pb-10">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={limpiarAviso} />}

      <div className="mb-8 h-96">
        <ImageGallery images={cuarto.fotos} />
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 md:px-8 lg:flex-row">
        <div className="min-w-0 flex-1">
          <Encabezado cuarto={cuarto} />
          <Specs cuarto={cuarto} />
          <InformacionAdicional texto={cuarto.informacion_adicional} />
          <Servicios servicios={cuarto.servicios} />
          <Ubicacion latitud={cuarto.latitud} longitud={cuarto.longitud} />
          <Reglas reglas={cuarto.reglas} />
        </div>

        <PanelPrecio
          cuarto={cuarto}
          esFavorito={esFavorito}
          onFavorito={marcarFavorito}
          onCompartir={compartir}
          resena={resena}
          onResena={puntuar}
        />
      </div>

      <SimilarRooms cuartos={similares} />
    </div>
  );
};

export default RoomDetail;
