import { Espacio, Condiciones, Conexion, Casa, Campus } from '@/presentation/components/room/room-detail/FichaEstudiante';
import { EquipamientoPublico } from '@/presentation/components/common/Equipamiento';
import { Link, Navigate, useParams, useLocation } from 'react-router-dom';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { FiArrowLeft } from 'react-icons/fi';
import { muestraDe } from '@/shared/fotos';
import ModalLogin from '../ModalLogin';
import './explore.css';
import './room-detail/detail.css';
import EnlaceParaCopiar from '@/presentation/components/common/EnlaceParaCopiar';
import Alert from '@/presentation/components/common/Alert';
import ImageGallery from '../common/ImageCarousel';
import { RoomDetailSkeleton, Skeleton } from '@/presentation/components/common/skeleton';
import ResenasCuarto from './room-detail/ResenasCuarto';
import ComentariosPropiedad from './room-detail/ComentariosPropiedad';
import { CasaVerificada } from './room-detail/Confianza';
import { useTitulo } from '@/presentation/hooks/useTitulo';
import { useSedePreferida } from '@/presentation/hooks/useSedePreferida';
import { RoomCard } from './RoomCard';
import { useDetalleCuarto } from './room-detail/useDetalleCuarto';
import {
  Encabezado,
  Specs,
  InformacionAdicional,
  Servicios,
  Ubicacion,
  Reglas,
  Precio,
  Propietario,
} from './room-detail/secciones';

function Acceso() {
  const { t } = useTranslation();
  const [modal, abrir] = useState(null);
  return <>
    <div className="room-login">
      <span>{t('detalle.acceso')}</span>
      <button className="room-link" onClick={() => abrir('login')}>{t('cabecera.iniciarSesion')}</button>
    </div>
    <ModalLogin isOpen={modal === 'login'} onClose={() => abrir(null)} />
  </>;
}

export const RoomDetail = () => {
  const { referencia } = useParams();
  return <FichaCuarto key={referencia} referencia={referencia} />;
};

function FichaCuarto({ referencia }) {
  const { search, hash } = useLocation();
  const preferida = useSedePreferida();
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
    puedeResenar, visitante, cuenta,
    fallo, reintentar,
  } = useDetalleCuarto(referencia);
  useTitulo(cuarto?.nombre);

  if (cargando) return <RoomDetailSkeleton />;
  if (!cuarto) {
    return <div className="room-fallo" role="status">
      <p>{t(fallo === 'servidor' ? 'cuartos.noDisponible' : 'cuartos.noEncontrado')}</p>
      <div className="room-fallo-acciones">
        {fallo === 'servidor' && <button type="button" data-variant="outline" className="ui-button" onClick={reintentar}>{t('cuartos.reintentar')}</button>}
        <Link className="room-link" to="/room">{t('cuartos.volverAlCatalogo')}</Link>
      </div>
    </div>;
  }

  if (cuarto.uuid && referencia !== cuarto.uuid) {
    return <Navigate to={rutaCuarto(cuarto) + search + hash} replace />;
  }

  return (
    <div className="room-page room-detail-entry">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={limpiarAviso} />}

      <Link to="/room" className="room-back"><FiArrowLeft />{t('cabecera.cuartos')}</Link>
      <ImageGallery cuarto={cuarto} precio={<Precio cuarto={cuarto} />}>
        <Encabezado cuarto={cuarto} esFavorito={esFavorito} onFavorito={marcarFavorito} onCompartir={compartir} />
      </ImageGallery>
      <EnlaceParaCopiar enlace={enlaceManual} onCerrar={cerrarEnlace} />
      <div className="room-body">
        <div className="room-details">
          <section>
            <h2>{t('detalle.sobre')}</h2>
            <Specs cuarto={cuarto} />
            <Espacio cuarto={cuarto} />
            <p className="whitespace-pre-wrap">{cuarto.descripcion}</p>
          </section>
          {cuarto.informacion_adicional && <InformacionAdicional texto={cuarto.informacion_adicional} />}
          <Condiciones cuarto={cuarto} />
          <Servicios servicios={cuarto.servicios}><Conexion cuarto={cuarto} /></Servicios>
          <EquipamientoPublico valores={cuarto.equipamiento} />
          <section id="informacion-casa">
            <h2 className="mb-3 text-xl font-bold">{t('cuartos.infoCasa')}</h2>
            <CasaVerificada fecha={cuarto.verificada_en} />
            {cuarto.nombre_propiedad && <p className="font-semibold">{cuarto.nombre_propiedad}</p>}
            {cuarto.direccion_propiedad && <p>{cuarto.direccion_propiedad}</p>}
            {cuarto.zona && <p>{cuarto.zona}</p>}
            {cuarto.n_pisos != null && <p>{t('detalle.pisos')} {cuarto.n_pisos}</p>}
            <Casa casa={cuarto} />
            {cuarto.descripcion_propiedad && <p className="mt-2 whitespace-pre-wrap">{cuarto.descripcion_propiedad}</p>}
          </section>
          <Reglas reglas={cuarto.reglas} />
          <Campus casa={cuarto} />
          <Ubicacion latitud={cuarto.latitud} longitud={cuarto.longitud} casa={cuarto} />
        </div>
        <Propietario partner={cuarto.partner} propiedadId={cuarto.propiedad_id} />
      </div>
      <div className="room-opinions" id="resenas">
        {visitante && <Acceso />}
        <ResenasCuarto key={'r' + cuarto.cuarto_id + '-' + cuenta} id={cuarto.cuarto_id} puedeResenar={puedeResenar} alGuardar={actualizarValoracion} />
        {cuarto.propiedad_id && <ComentariosPropiedad key={'c' + cuarto.propiedad_id + '-' + cuenta} id={cuarto.propiedad_id} puedeComentar={puedeResenar} />}
      </div>
      {(similares === null || similares.length > 0) && <section className="room-similar">
        <h2>{t('detalle.similares')}</h2>
        <div className="room-other-grid" aria-busy={similares === null}>
          {similares === null && [1, 2, 3].map(n => (
            <Skeleton key={n} className="aspect-[1.55] w-full !rounded-xl" />
          ))}
          {similares?.map(c => <RoomCard key={c.cuarto_id} cuarto={c} variante="explorar" muestra={muestraDe(c.cuarto_id)} donde={{ preferida }} />)}
        </div>
      </section>}
    </div>
  );
}

export default RoomDetail;
