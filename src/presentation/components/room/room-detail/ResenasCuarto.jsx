import { useCallback, useEffect, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { guardarResena, fetchMiResena, eliminarResena } from '@/infrastructure/services/room.service';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Button } from '@/presentation/components/common/Button';

export default function ResenasCuarto({ id, puedeResenar = false, alGuardar }) {
  const consultar = useCallback(pag => api.get('/resena/publicas/' + id + consultaDe(pag)), [id]);
  const { datos, pagina, irAPagina, cargando, recargar, error } = usePaginado(consultar, { porPagina: 6, desplazar: false });
  const [form, editar] = useState({ calificacion: '', comentario: '' });
  const [propia, setPropia] = useState(false);
  const [estado, notificar] = useState({});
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
    if (estado.cargando) return;
    notificar({ cargando: true });
    try {
      const { valoracion } = await guardarResena(id, { ...form, calificacion: Number(form.calificacion) });
      setPropia(true);
      alGuardar?.(valoracion);
      await recargar();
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
      notificar({ aviso: 'Reseña eliminada.' });
    } catch (e) { notificar({ error: e.message }); }
  }
  return <section className="space-y-3 border-t py-5">
    <h2 className="text-lg font-bold">Reseñas del cuarto</h2>
    {puedeResenar && <form onSubmit={enviar} className="space-y-2">
      <label className="block">Calificación <select value={form.calificacion} required
        onChange={e => editar({ ...form, calificacion: e.target.value })}>
        <option value="">Elegir</option>{[1,2,3,4,5].map(n => <option key={n}>{n}</option>)}
      </select></label>
      <label className="block">Comentario de tu reseña<textarea className="block w-full rounded border p-2" maxLength={500}
        value={form.comentario} onChange={e => editar({ ...form, comentario: e.target.value })} /></label>
      <Button type="submit" disabled={estado.cargando}>{propia ? 'Actualizar reseña' : 'Guardar reseña'}</Button>
      {propia && <button type="button" className="ml-3 text-red-700 underline" disabled={estado.cargando} onClick={quitar}>Eliminar mi reseña</button>}
    </form>}
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert">{estado.error}</p>}
    {cargando && <p>Cargando reseñas…</p>}
    {error && <button onClick={recargar}>Reintentar reseñas</button>}
    {!cargando && !error && !datos?.items.length && <p>Sin reseñas en esta página.</p>}
    <ul className="space-y-2">{datos?.items.map(item => <li className="rounded-lg border p-3" key={item.resena_id}>
      <strong>{item.autor} · {item.calificacion}/5</strong><p className="whitespace-pre-wrap break-words">{item.comentario}</p>
    </li>)}</ul>
    {pagina > 1 && <button className="mr-4 underline" onClick={() => irAPagina(pagina - 1)}>Reseñas anteriores</button>}
    {datos?.items.length === 6 && <button className="underline" onClick={() => irAPagina(pagina + 1)}>Más reseñas</button>}
  </section>;
}
