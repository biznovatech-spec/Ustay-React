import { simbolo } from '@/shared/moneda';
import { Casa, Campus } from '@/presentation/components/room/room-detail/FichaEstudiante';
import { Link, useParams } from 'react-router-dom';
import { useCallback } from 'react';
import { FiArrowLeft, FiEdit2, FiHash, FiLayers, FiMapPin, FiHome } from 'react-icons/fi';
import { estadoPropiedad } from './estado';
import { getPropertyByUuid, getPropertyById } from '@/infrastructure/services/property.service';
import ImageGallery from '@/presentation/components/common/ImageCarousel';
import { Ubicacion } from '@/presentation/components/room/room-detail/secciones';
import { PropertyDetailSkeleton } from '@/presentation/components/common/skeleton';
import { Rating } from '@/presentation/components/common/Rating';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { fotoPublica } from '@/shared/fotos';
import '@/presentation/components/room/explore.css';
import '@/presentation/components/room/room-detail/detail.css';
import '../../ims.css';

// cada estado tiene su punto de color, no solo el texto
const TONO = {
  Verificado: 'ims-estado-si',
  Pendiente: 'ims-estado-espera',
  Rechazado: 'ims-estado-no',
  'No verificado': 'ims-estado-no',
};

const PropertyRoomDetail = () => {
  const { id, uuid } = useParams();

  // el enlace puede traer el uuid publico o el id antiguo
  const consultar = useCallback(
    () => (uuid ? getPropertyByUuid(uuid) : getPropertyById(id)),
    [id, uuid]
  );

  const { datos, cargando, error } = useConsulta(consultar);
  const propiedad = datos?.propiedad ?? null;

  if (cargando) return <PropertyDetailSkeleton />;
  if (error || !propiedad) {
    return <p role="alert" className="p-6">{error?.message || 'No se pudo cargar la propiedad'}</p>;
  }

  const estado = estadoPropiedad(propiedad.estado_verificacion);
  const cuartos = propiedad.cuartos || [];
  const titulo = propiedad.nombre
    || 'Propiedad de ' + [propiedad.nombre_partner, propiedad.apellido_partner].filter(Boolean).join(' ');
  const fotos = [propiedad.foto, propiedad.foto_2, propiedad.foto_3].filter(Boolean);
  const galeria = { cuarto_id: propiedad.propiedad_id, nombre: titulo, fotos };

  return (
    <div className="room-page">
      <Link to="/IMS/property" className="room-back"><FiArrowLeft />Propiedades</Link>

      <ImageGallery cuarto={galeria}>
        <div className="room-tools">
          <span className={'ims-estado ' + (TONO[estado] || '')}>{estado}</span>
        </div>
        <div className="room-caption">
          <h1>{titulo}</h1>
          <a href="#ubicacion"><FiMapPin />{propiedad.direccion || propiedad.direccion_completa}</a>
        </div>
      </ImageGallery>

      <div className="room-body">
        <div className="room-details">
          <section>
            <h2>Sobre esta propiedad</h2>
            <dl className="room-specs">
              <div><dt><FiLayers />Pisos</dt><dd>{propiedad.n_pisos ?? '—'}</dd></div>
              <div><dt><FiHash />Cuartos</dt><dd>{cuartos.length}</dd></div>
              <div><dt><FiMapPin />Zona</dt><dd>{propiedad.zona || '—'}</dd></div>
              <div><dt><FiHome />Verificación</dt><dd>{estado}</dd></div>
            </dl>
            <Casa casa={propiedad} />
            {propiedad.descripcion && <p className="whitespace-pre-wrap">{propiedad.descripcion}</p>}
            {propiedad.referencia && <p className="mt-2">Referencia: {propiedad.referencia}</p>}
          </section>

          <Campus casa={propiedad} />
          {propiedad.reglas && (
            <section>
              <h2>Reglas de la casa</h2>
              <ul className="room-rules">
                {propiedad.reglas.split(/[,\n]/).map((regla, i) => regla.trim() && <li key={i}>{regla.trim()}</li>)}
              </ul>
            </section>
          )}

          <section>
            <h2>Cuartos de esta propiedad</h2>
            {cuartos.length ? (
              <ul className="ims-lista-cuartos">
                {cuartos.map((cuarto) => (
                  <li key={cuarto.cuarto_id}>
                    <Link to={rutaCuarto(cuarto)}>
                      <img src={fotoPublica(cuarto.foto || cuarto.fotos?.[0], cuarto.cuarto_id)} alt="" loading="lazy" />
                      <span>
                        <strong>{cuarto.nombre || 'Cuarto ' + cuarto.n_cuarto}</strong>
                        <small>{simbolo(cuarto.moneda)} {cuarto.precio} / {cuarto.periodo || propiedad.periodo}</small>
                        <Rating valor={cuarto.valoracion} estrellas />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Esta propiedad todavía no tiene cuartos.</p>
            )}
          </section>

          <Ubicacion latitud={propiedad.latitud} longitud={propiedad.longitud} />
        </div>

        <div className="ims-room-side">
          <aside className="room-host">
            <p>Propietario</p>
            <h2>{[propiedad.nombre_partner, propiedad.apellido_partner].filter(Boolean).join(' ') || 'Sin especificar'}</h2>
            {propiedad.telefono_partner && <a className="room-link" href={'tel:' + propiedad.telefono_partner}>{propiedad.telefono_partner}</a>}
            {propiedad.correo_partner && <a className="room-link" href={'mailto:' + propiedad.correo_partner}>{propiedad.correo_partner}</a>}
            <a className="room-link" href="#ubicacion"><FiMapPin />Ver en el mapa</a>
          </aside>

          {['Verificado', 'No verificado', 'Rechazado'].includes(estado) && (
            <Link className="ui-button w-full" to={'/IMS/property/editar-propiedad/' + propiedad.propiedad_id}>
              <FiEdit2 />Editar esta propiedad
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyRoomDetail;
