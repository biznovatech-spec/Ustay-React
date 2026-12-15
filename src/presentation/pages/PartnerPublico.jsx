import { useTranslation } from 'react-i18next';
import { FiArrowLeft, FiMapPin } from 'react-icons/fi';
import { Avatar } from '../components/common/Avatar';
import { fotoPublica, esMuestra } from '@/shared/fotos';
import { traducirPeriodo } from '@/shared/catalogo';
import '../components/room/room-detail/detail.css';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import ComentariosPropiedad from '../components/room/room-detail/ComentariosPropiedad';
import ResenasCuarto from '../components/room/room-detail/ResenasCuarto';

function Propiedad({ item }) {
  const { t } = useTranslation();
  const [abierta, abrir] = useState(false);
  const [resenas, seleccionar] = useState(null);
  return <article className="host-property">
    <h3>{item.nombre || item.zona || 'Propiedad ' + item.propiedad_id}</h3>
    {item.nombre && item.zona && <p className="flex items-center gap-1"><FiMapPin />{item.zona}</p>}
    <ul>{item.cuartos.map(c => <li key={c.cuarto_id}>
      <div className="host-unit">
        <img src={fotoPublica(c.portada, c.cuarto_id)} alt="" loading="lazy" />
        <div>
          <Link to={rutaCuarto(c)}>{c.nombre || t('cuartos.cuarto')}</Link>
          <p>{c.precio != null && <><strong>S/ {Number(c.precio).toLocaleString('es-PE')}</strong> / {traducirPeriodo(c.periodo)} · </>}
            {c.disponibilidad != null && t(c.disponibilidad ? 'cuartos.disponible' : 'cuartos.noDisponible')}</p>
          <button className="room-link" aria-expanded={resenas === c.cuarto_id}
            onClick={() => seleccionar(resenas === c.cuarto_id ? null : c.cuarto_id)}>
            {resenas === c.cuarto_id ? 'Ocultar reseñas' : 'Ver reseñas'}
          </button>
        </div>
      </div>
      {resenas === c.cuarto_id && <ResenasCuarto id={resenas} />}
    </li>)}</ul>
    <button className="room-link" aria-expanded={abierta} onClick={() => abrir(!abierta)}>
      {abierta ? 'Ocultar comentarios' : 'Ver comentarios de la propiedad'}
    </button>
    {abierta && <ComentariosPropiedad id={item.propiedad_id} />}
  </article>;
}

export default function PartnerPublico() {
  const { t } = useTranslation();
  const { uuid } = useParams();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [uuid]);
  const ruta = '/partner/public/' + encodeURIComponent(uuid);
  const consultar = useCallback(async pag => {
    const [{partner}, publicaciones] = await Promise.all([
      api.get(ruta), api.get(ruta + '/publicaciones' + consultaDe(pag)),
    ]);
    return { partner, ...publicaciones };
  }, [ruta]);
  const { datos, paginacion, irAPagina, cargando, error, recargar } = usePaginado(consultar);
  if (error) return <main className="p-8"><button onClick={recargar}>No se pudo abrir el perfil. Reintentar</button></main>;
  if (cargando || !datos) return <p className="p-8">Cargando perfil…</p>;
  const { partner, items } = datos;
  return <main className="host-page">
    <Link to="/room" className="room-back"><FiArrowLeft />{t('cabecera.cuartos')}</Link>
    <div className="host-body">
      <aside className="room-host">
        <Avatar nombre={partner.nombre || ''} apellido={partner.apellido_pa || ''} foto={partner.foto} tamano="xl" />
        <p>{t('detalle.propietario')}</p>
        <h1>{partner.nombre} {partner.apellido_pa}</h1>
        {partner.cuartos != null && <dl className="host-stats">
          <div><dt>{t('detalle.cuartos')}</dt><dd>{partner.cuartos}</dd></div>
          <div><dt>{t('detalle.resenas')}</dt><dd>{partner.resenas}</dd></div>
          {partner.promedio != null && <div><dt>{t('detalle.media')}</dt><dd>{partner.promedio}/5</dd></div>}
        </dl>}
        <div className="room-social">
          {partner.instagram && <a href={partner.instagram} target="_blank" rel="noreferrer">Instagram</a>}
          {partner.facebook && <a href={partner.facebook} target="_blank" rel="noreferrer">Facebook</a>}
        </div>
      </aside>
      <div>
        <h2>{t('detalle.publicaciones')}{paginacion && ' · ' + paginacion.total}</h2>
        {!items.length && <p>Este propietario todavía no tiene propiedades publicadas.</p>}
        {items.some(p => p.cuartos.some(c => esMuestra(c.portada))) &&
          <p className="mb-5 text-sm text-neutral-500">Imágenes referenciales</p>}
        {items.map(item => <Propiedad key={item.propiedad_id} item={item} />)}
        <Paginator paginacion={paginacion} onPageChange={irAPagina} />
      </div>
    </div>
  </main>;
}
