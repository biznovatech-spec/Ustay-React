import { useCallback, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { api } from '@/infrastructure/http';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import ImageGallery from '@/presentation/components/common/ImageCarousel';
import { PropertyDetailSkeleton } from '@/presentation/components/common/skeleton';
import { Casa, Campus } from '@/presentation/components/room/room-detail/FichaEstudiante';
import { Reglas, Ubicacion } from '@/presentation/components/room/room-detail/secciones';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { fotoPublica } from '@/shared/fotos';
import { simbolo } from '@/shared/moneda';
import '@/presentation/components/room/room-detail/detail.css';
import './casa-publica.css';

export default function CasaPublica() {
  const { id } = useParams();
  const { state } = useLocation();
  const consultar = useCallback(() => api.get('/propiedad/publica/' + encodeURIComponent(id)), [id]);
  const { datos, cargando, error, recargar } = useConsulta(consultar);
  const cuartoOrigen = state?.cuarto?.startsWith('/room/') ? state.cuarto : null;
  const volver = <Link className="room-back" to={cuartoOrigen || '/room'}>
    <FiArrowLeft />{cuartoOrigen ? 'Volver al cuarto' : 'Explorar cuartos'}
  </Link>;

  useEffect(() => { window.scrollTo(0, 0); }, [id]);

  if (cargando) return <PropertyDetailSkeleton />;
  if (error || !datos?.propiedad) return <main className="room-page casa-publica">
    {volver}
    <p role="alert">{error?.status === 404 ? 'Esta casa no está disponible.' : 'No se pudo cargar la información de la casa.'}</p>
    {error?.status !== 404 && <button className="room-cta mt-4" onClick={recargar}>Reintentar</button>}
  </main>;

  const { propiedad, cuartos } = datos;
  const titulo = propiedad.nombre || (propiedad.zona ? 'Casa en ' + propiedad.zona : 'Información de la casa');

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
          <h2>Sobre la casa</h2>
          {propiedad.descripcion && <p className="whitespace-pre-wrap">{propiedad.descripcion}</p>}
          {propiedad.n_pisos != null && <p className="mt-2">{propiedad.n_pisos} {propiedad.n_pisos === 1 ? 'piso' : 'pisos'}</p>}
          <Casa casa={propiedad} />
        </section>
        <Reglas reglas={propiedad.reglas} />
        <Campus casa={propiedad} />
        <Ubicacion latitud={propiedad.latitud} longitud={propiedad.longitud} />
      </div>
      <aside className="room-host casa-cuartos">
        <h2>Cuartos disponibles</h2>
        {cuartos.length ? <ul>{cuartos.map(cuarto => <li key={cuarto.cuarto_id}>
          <Link to={rutaCuarto(cuarto)}>
            <img src={fotoPublica(cuarto.foto, cuarto.cuarto_id)} loading="lazy" alt="" />
            <span><strong>{cuarto.nombre || 'Ver cuarto'}</strong>
              <small>{simbolo(cuarto.moneda)} {cuarto.precio}{cuarto.periodo && ' / ' + cuarto.periodo}</small></span>
            <FiArrowUpRight aria-hidden />
          </Link>
        </li>)}</ul> : <p>Esta casa no tiene cuartos disponibles en este momento.</p>}
      </aside>
    </div>
  </main>;
}
