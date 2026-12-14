import { EquipamientoPublico } from '@/presentation/components/common/Equipamiento';
import { Navigate, useParams, useLocation } from 'react-router-dom';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { useTranslation } from 'react-i18next';
import 'swiper/css';
import EnlaceParaCopiar from '@/presentation/components/common/EnlaceParaCopiar';
import Alert from '@/presentation/components/common/Alert';
import ImageGallery from '../common/ImageCarousel';
import { RoomDetailSkeleton } from '@/presentation/components/common/skeleton';
import ResenasCuarto from './room-detail/ResenasCuarto';
import ComentariosPropiedad from './room-detail/ComentariosPropiedad';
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
  const { referencia } = useParams();
  const { search, hash } = useLocation();
  const { t } = useTranslation();
  const {
    cuarto,
    similares,
    cargando,
    aviso,
    esFavorito,
    limpiarAviso,
    marcarFavorito,
    compartir,
    enlaceManual,
    cerrarEnlace,
    actualizarValoracion,
    puedeResenar,
  } = useDetalleCuarto(referencia);

  if (cargando) return <RoomDetailSkeleton />;
  if (!cuarto) {
    return <p className="py-20 text-center text-gray-500">{t('cuartos.noEncontrado')}</p>;
  }

  if (cuarto.uuid && referencia !== cuarto.uuid) {
    return <Navigate to={rutaCuarto(cuarto) + search + hash} replace />;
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
          <EquipamientoPublico valores={cuarto.equipamiento} />
          <Ubicacion latitud={cuarto.latitud} longitud={cuarto.longitud} />
          <section id="informacion-casa" className="scroll-mt-32 border-t border-gray-200 py-6">
            <h2 className="mb-3 text-xl font-bold">{t('cuartos.infoCasa')}</h2>
            {cuarto.nombre_propiedad && <p className="font-semibold">{cuarto.nombre_propiedad}</p>}
            {cuarto.direccion_propiedad && <p>{cuarto.direccion_propiedad}</p>}
            {cuarto.zona && <p>{cuarto.zona}</p>}
            {cuarto.n_pisos != null && <p>Pisos: {cuarto.n_pisos}</p>}
            {cuarto.descripcion_propiedad && <p className="mt-2 whitespace-pre-wrap">{cuarto.descripcion_propiedad}</p>}
            <Reglas reglas={cuarto.reglas} />
          </section>
          {/* la clave lleva prefijo: dos hermanos con el mismo numero chocarian */}
          <ResenasCuarto key={`resenas-${cuarto.cuarto_id}`} id={cuarto.cuarto_id} puedeResenar={puedeResenar} alGuardar={actualizarValoracion} />
          {cuarto.propiedad_id && <ComentariosPropiedad key={`comentarios-${cuarto.propiedad_id}`} id={cuarto.propiedad_id} puedeComentar={puedeResenar} />}
        </div>

        <div className="w-full lg:w-[320px] lg:shrink-0">
        <PanelPrecio
          cuarto={cuarto}
          esFavorito={esFavorito}
          onFavorito={marcarFavorito}
          onCompartir={compartir}
        />
        <EnlaceParaCopiar enlace={enlaceManual} onCerrar={cerrarEnlace} />
        </div>
      </div>

      <SimilarRooms cuartos={similares} />
    </div>
  );
};

export default RoomDetail;
