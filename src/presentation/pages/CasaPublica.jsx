import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { api } from '@/infrastructure/http';
import { useTitulo } from '@/presentation/hooks/useTitulo';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import ImageGallery from '@/presentation/components/common/ImageCarousel';
import { PropertyDetailSkeleton } from '@/presentation/components/common/skeleton';
import { Casa, Campus } from '@/presentation/components/room/room-detail/FichaEstudiante';
import { CasaVerificada } from '@/presentation/components/room/room-detail/Confianza';
import { Reglas, Ubicacion } from '@/presentation/components/room/room-detail/secciones';
import { traducirPeriodo } from '@/shared/catalogo';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { fotoPublica } from '@/shared/fotos';
import { simbolo } from '@/shared/moneda';
import '@/presentation/components/room/room-detail/detail.css';
import './casa-publica.css';

export default function CasaPublica() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { state } = useLocation();
  const consultar = useCallback(() => api.get('/propiedad/publica/' + encodeURIComponent(id)), [id]);
  const { datos, cargando, error, recargar } = useConsulta(consultar);
  const cuartoOrigen = state?.cuarto?.startsWith('/room/') ? state.cuarto : null;
  const volver = <Link className="room-back" to={cuartoOrigen || '/room'}>
    <FiArrowLeft />{t(cuartoOrigen ? 'casa.volver' : 'casa.explorar')}
  </Link>;

  const casa = datos?.propiedad;
  const titulo = casa && (casa.nombre || (casa.zona ? t('casa.enZona', { zona: casa.zona }) : t('cuartos.infoCasa')));
  useTitulo(titulo);

  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  if (cargando) return <PropertyDetailSkeleton label={t('casa.cargando')} />;
  if (error || !datos?.propiedad) return <main className="room-page casa-publica">
    {volver}
    <p role="alert">{t(error?.status === 404 ? 'casa.noDisponible' : 'casa.error')}</p>
    {error?.status !== 404 && <button data-variant="outline" className="ui-button mt-4" onClick={recargar}>{t('cuartos.reintentar')}</button>}
  </main>;

  const { propiedad, cuartos } = datos;

  return <main className="room-page casa-publica">
    {volver}
    <ImageGallery cuarto={{ nombre: titulo, fotos: propiedad.fotos || [] }}>
      <div className="room-caption">
        <h1>{titulo}</h1>
        {(propiedad.direccion || propiedad.zona) && <p className="flex items-center gap-2"><FiMapPin />{propiedad.direccion || propiedad.zona}</p>}
      </div>
    </ImageGallery>
    <div className="room-body">
      <div className="room-details">
        <section>
          <h2>{t('casa.sobre')}</h2>
          <CasaVerificada fecha={propiedad.verificada_en} />
          {propiedad.descripcion && <p className="whitespace-pre-wrap">{propiedad.descripcion}</p>}
          {propiedad.n_pisos != null && <p className="mt-2">{t('casa.pisos', { count: Number(propiedad.n_pisos) })}</p>}
          <Casa casa={propiedad} />
        </section>
        <Reglas reglas={propiedad.reglas} />
        <Campus casa={propiedad} />
        <Ubicacion latitud={propiedad.latitud} longitud={propiedad.longitud} casa={propiedad} />
      </div>
      <aside className="room-host casa-cuartos">
        <h2>{t('casa.cuartos')}</h2>
        {cuartos.length ? <ul>{cuartos.map(cuarto => <li key={cuarto.cuarto_id}>
          <Link to={rutaCuarto(cuarto)}>
            <img src={fotoPublica(cuarto.foto, cuarto.cuarto_id)} loading="lazy" alt="" />
            <span><strong>{cuarto.nombre || t('casa.verCuarto')}</strong>
              <small>{simbolo(cuarto.moneda)} {cuarto.precio}{cuarto.periodo && ' / ' + traducirPeriodo(cuarto.periodo)}</small></span>
            <FiArrowUpRight aria-hidden />
          </Link>
        </li>)}</ul> : <p>{t('casa.sinCuartos')}</p>}
      </aside>
    </div>
  </main>;
}
