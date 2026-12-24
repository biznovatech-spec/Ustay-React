import { Espacio, Condiciones, Conexion, Casa, Campus } from '@/presentation/components/room/room-detail/FichaEstudiante';
import { useParams, Link } from 'react-router-dom';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowLeft, FiEdit2, FiHome, FiMail, FiPhone } from 'react-icons/fi';
import { fetchRoomById, fetchRooms } from '@/infrastructure/services/room.service';
import { addFavorite, getFavoriteOfRoom } from '@/infrastructure/services/favorite.service';
import Alert from '@/presentation/components/common/Alert';
import ImageGallery from '@/presentation/components/common/ImageCarousel';
import { EquipamientoPublico } from '@/presentation/components/common/Equipamiento';
import { RoomDetailSkeleton } from '@/presentation/components/common/skeleton';
import ResenasCuarto from '@/presentation/components/room/room-detail/ResenasCuarto';
import { SimilarRooms } from '@/presentation/components/room/SimilarRooms';
import {
  Encabezado,
  Specs,
  InformacionAdicional,
  Servicios,
  Ubicacion,
  Reglas,
  Precio,
  Propietario,
} from '@/presentation/components/room/room-detail/secciones';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';
import { copiarEnlaceCuarto } from '@/shared/rutasCuarto';
import { enlaceWhatsApp } from '@/shared/contacto';
import '@/presentation/components/room/explore.css';
import '@/presentation/components/room/room-detail/detail.css';
import { tp } from '@/i18n/panel';

const RoomDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const usuarioId = useUsuarioId();
  const [aviso, avisar] = useState(null);
  const [esFavorito, setEsFavorito] = useState(false);

  // el cuarto, los parecidos y si ya es favorito se piden a la vez, no uno detras de otro
  const consultar = useCallback(async () => {
    const detalle = await fetchRoomById(id);
    const [parecidos, favorito] = await Promise.all([
      fetchRooms({ tipo: detalle.cuarto?.tipo_cuarto, porPagina: 7 }),
      usuarioId ? getFavoriteOfRoom(usuarioId, id).catch(() => null) : null,
    ]);

    return {
      room: { ...detalle.cuarto, servicios: detalle.servicios, fotos: detalle.fotos || [] },
      similares: (parecidos.cuartos || []).filter((r) => r.cuarto_id !== Number(id)).slice(0, 6),
      favorito: Boolean(favorito?.favorito_id),
    };
  }, [id, usuarioId]);

  const { datos, cargando } = useConsulta(consultar);
  const cuarto = datos?.room ?? null;
  const similares = datos?.similares ?? [];

  // la respuesta manda mientras no se toque el corazon
  const guardado = esFavorito || Boolean(datos?.favorito);

  const marcarFavorito = async () => {
    if (!usuarioId) return;
    if (guardado) return avisar({ tipo: 'warning', mensaje: tp('Este cuarto ya está en tus favoritos.') });

    try {
      await addFavorite(usuarioId, id);
      setEsFavorito(true);
      avisar({ tipo: 'success', mensaje: tp('Añadido a favoritos') });
    } catch (error) {
      avisar({ tipo: 'error', mensaje: error.message || tp('No se pudo guardar en favoritos') });
    }
  };

  const compartir = async () => {
    const { enlace, copiado } = await copiarEnlaceCuarto(cuarto);
    avisar({ tipo: copiado ? 'success' : 'warning', mensaje: copiado ? tp('Enlace copiado') : enlace });
  };

  if (cargando) return <RoomDetailSkeleton />;
  if (!cuarto) return <p role="alert" className="py-10 text-center">{tp('No se pudo cargar el cuarto.')}</p>;

  return (
    <div className="room-page">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => avisar(null)} />}

      <Link to="/IMS/room" className="room-back"><FiArrowLeft />{tp('Cuartos')}</Link>
      <ImageGallery cuarto={cuarto} precio={<Precio cuarto={cuarto} />}>
        <Encabezado cuarto={cuarto} esFavorito={guardado} onFavorito={marcarFavorito} onCompartir={compartir} />
      </ImageGallery>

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
            <h2>{t('cuartos.infoCasa')}</h2>
            {cuarto.nombre_propiedad && <p className="font-semibold">{cuarto.nombre_propiedad}</p>}
            {cuarto.direccion_propiedad && <p>{cuarto.direccion_propiedad}</p>}
            {cuarto.zona && <p>{cuarto.zona}</p>}
            {cuarto.n_pisos != null && <p>{t('detalle.pisos')} {cuarto.n_pisos}</p>}
            <Casa casa={cuarto} />
            {cuarto.descripcion_propiedad && <p className="mt-2 whitespace-pre-wrap">{cuarto.descripcion_propiedad}</p>}
            {cuarto.propiedad_id && (
              <Link className="room-link mt-3" to={'/IMS/property/' + cuarto.propiedad_id}>
                <FiHome />{tp('Ver la propiedad en el panel')}
              </Link>
            )}
          </section>
          <Reglas reglas={cuarto.reglas} />
          <Campus casa={cuarto} />
          <Ubicacion latitud={cuarto.latitud} longitud={cuarto.longitud} />
        </div>

        <div className="ims-room-side">
          <Propietario partner={cuarto.partner} />
          {/* la ficha publica solo ofrece WhatsApp; el dueno necesita los tres */}
          <div className="ims-contacto">
            {cuarto.partner?.telefono && (
              <a href={'tel:' + cuarto.partner.telefono} aria-label={tp('Llamar al partner')} title={tp('Llamar')}>
                <FiPhone />
              </a>
            )}
            {enlaceWhatsApp(cuarto.partner?.telefono) && (
              <a href={enlaceWhatsApp(cuarto.partner.telefono)} target="_blank" rel="noreferrer" aria-label={tp('Escribir por WhatsApp')} title={tp('WhatsApp')}>
                <FaWhatsapp />
              </a>
            )}
            {cuarto.partner?.correo && (
              <a href={'mailto:' + cuarto.partner.correo} aria-label={tp('Escribir al correo del partner')} title={tp('Correo')}>
                <FiMail />
              </a>
            )}
          </div>

          {/* el dueno no resena su cuarto: desde aqui lo que hace es editarlo */}
          <Link className="ui-button w-full" to={'/IMS/room/editar-cuarto/' + cuarto.cuarto_id}>
            <FiEdit2 />{tp('Editar este cuarto')}
          </Link>
        </div>
      </div>

      <div className="room-opinions" id="resenas">
        <ResenasCuarto id={cuarto.cuarto_id} puedeResenar={false} />
      </div>

      <SimilarRooms cuartos={similares} />
    </div>
  );
};

export default RoomDetail;
