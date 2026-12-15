import { Paginator } from '../../common/Paginator';
import Opinion from './Opinion';
import { FiStar } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { guardarResena, fetchMiResena, eliminarResena } from '@/infrastructure/services/room.service';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Button } from '@/presentation/components/common/Button';

export default function ResenasCuarto({ id, puedeResenar = false, alGuardar }) {
  const { t } = useTranslation();
  const consultar = useCallback(pag => api.get('/resena/publicas/' + id + consultaDe(pag)), [id]);
  const { datos, pagina, paginacion, irAPagina, cargando, recargar, error } = usePaginado(consultar, { porPagina: 6, desplazar: false });
  const [form, editar] = useState({ calificacion: '', comentario: '' });
  const [propia, setPropia] = useState(false);
  const [estado, notificar] = useState({});
  // el formulario no ocupa sitio hasta que alguien dice que quiere resenar
  const [abierto, abrir] = useState(false);
  useEffect(() => {
    if (!puedeResenar) return;
    let vigente = true;
    fetchMiResena(id).then(({ resena }) => {
      if (vigente && resena) { setPropia(true); editar({ calificacion: String(resena.calificacion), comentario: resena.comentario ?? '' }); }
    }).catch(() => {});
    return () => { vigente = false; };
  }, [id, puedeResenar]);
  async function enviar(e) {
    e.preventDefault();
    if (!puedeResenar || estado.cargando) return;
    notificar({ cargando: true });
    try {
      const { valoracion } = await guardarResena(id, { ...form, calificacion: Number(form.calificacion) });
      setPropia(true);
      alGuardar?.(valoracion);
      await recargar();
      abrir(false);
      notificar({ aviso: 'Reseña guardada.' });
    } catch (e) { notificar({ error: e.message }); }
  }
  async function quitar() {
    if (estado.cargando || !window.confirm('¿Eliminar tu reseña de este cuarto?')) return;
    notificar({ cargando: true });
    try {
      const { valoracion } = await eliminarResena(id);
      setPropia(false);
      editar({ calificacion: '', comentario: '' });
      alGuardar?.(valoracion);
      if (pagina > 1) irAPagina(1);
      else await recargar();
      abrir(false);
      notificar({ aviso: 'Reseña eliminada.' });
    } catch (e) { notificar({ error: e.message }); }
  }
  return <section className="space-y-3 border-t py-5">
    <h2 className="text-lg font-bold">Reseñas del cuarto</h2>
    {puedeResenar && !abierto && <Button type="button" onClick={() => abrir(true)}>
      {propia ? 'Editar mi reseña' : '¿Deseas agregar una reseña?'}
    </Button>}
    {puedeResenar && abierto && <form onSubmit={enviar} className="space-y-2">
      <fieldset>
        <legend>Calificación</legend>
        <div className="room-stars">{[1, 2, 3, 4, 5].map(n =>
          <label key={n}>
            <input className="sr-only" type="radio" name="calificacion" value={n}
              aria-label={t('cuartos.puntuar', { valor: n })} required
              checked={Number(form.calificacion) === n}
              onChange={e => editar({ ...form, calificacion: e.target.value })} />
            <FiStar aria-hidden color={n <= Number(form.calificacion) ? '#f48320' : '#89847d'}
              fill={n <= Number(form.calificacion) ? '#ffad2e' : 'none'} />
          </label>
        )}</div>
      </fieldset>
      <label className="block">Comentario de tu reseña<textarea className="block w-full rounded border p-2" maxLength={500}
        value={form.comentario} onChange={e => editar({ ...form, comentario: e.target.value })} /></label>
      <Button type="submit" disabled={estado.cargando}>{propia ? 'Actualizar reseña' : 'Guardar reseña'}</Button>
      <button type="button" className="ml-3 underline" disabled={estado.cargando} onClick={() => abrir(false)}>Cancelar</button>
      {propia && <button type="button" className="ml-3 text-red-700 underline" disabled={estado.cargando} onClick={quitar}>Eliminar mi reseña</button>}
    </form>}
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert">{estado.error}</p>}
    {cargando && <p>Cargando reseñas…</p>}
    {error && <button onClick={recargar}>Reintentar reseñas</button>}
    {!cargando && !error && !datos?.items.length && <p>Todavía no hay reseñas de este cuarto.</p>}
    <ul className="room-posts">{datos?.items.map(item => <li key={item.resena_id}>
      <Opinion item={item} />
    </li>)}</ul>
    <Paginator paginacion={paginacion} onPageChange={irAPagina} />
  </section>;
}
