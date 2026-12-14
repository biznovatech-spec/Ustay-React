import { rutaCuarto } from '@/shared/rutasCuarto';
import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import ComentariosPropiedad from '../components/room/room-detail/ComentariosPropiedad';
import ResenasCuarto from '../components/room/room-detail/ResenasCuarto';

function Propiedad({ item }) {
  const [abierta, abrir] = useState(false);
  const [resenas, seleccionar] = useState(null);
  return <article className="space-y-3 rounded-xl border bg-white p-5">
    <h2 className="text-xl font-bold">{item.nombre || 'Propiedad ' + item.propiedad_id}</h2>
    {item.zona && <p>{item.zona}</p>}
    <ul className="space-y-2">{item.cuartos.map(c => <li key={c.cuarto_id} className="flex flex-wrap gap-3">
      <Link className="underline" to={rutaCuarto(c)}>{c.nombre}</Link>
      <button className="underline" onClick={() => seleccionar(resenas === c.cuarto_id ? null : c.cuarto_id)}>
        {resenas === c.cuarto_id ? 'Ocultar reseñas' : 'Ver reseñas'}
      </button>
    </li>)}</ul>
    {resenas && <ResenasCuarto key={resenas} id={resenas} />}
    <button className="underline" onClick={() => abrir(!abierta)}>{abierta ? 'Ocultar comentarios' : 'Ver comentarios de la propiedad'}</button>
    {abierta && <ComentariosPropiedad id={item.propiedad_id} />}
  </article>;
}

export default function PartnerPublico() {
  const { uuid } = useParams();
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
  return <main className="mx-auto max-w-5xl space-y-4 p-6">
    <h1 className="text-3xl font-bold">{datos.partner.nombre} {datos.partner.apellido_pa}</h1>
    <div className="flex gap-3">
      {datos.partner.instagram && <a href={datos.partner.instagram} className="underline" target="_blank" rel="noreferrer">Instagram</a>}
      {datos.partner.facebook && <a href={datos.partner.facebook} className="underline" target="_blank" rel="noreferrer">Facebook</a>}
    </div>
    {!datos.items.length && <p>Este partner todavía no tiene propiedades publicadas.</p>}
    {datos.items.map(item => <Propiedad key={item.propiedad_id} item={item} />)}
    <Paginator paginacion={paginacion} onPageChange={irAPagina} />
  </main>;
}
