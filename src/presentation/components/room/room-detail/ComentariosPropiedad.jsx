import { useCallback, useEffect, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Button } from '@/presentation/components/common/Button';

export default function ComentariosPropiedad({ id, puedeComentar }) {
  const ruta = '/participacion/propiedades/' + id;
  const consultar = useCallback(pag => api.get(ruta + '/comentarios' + consultaDe(pag)), [ruta]);
  const { datos, paginacion, irAPagina, cargando, error, recargar } = usePaginado(consultar, { desplazar: false });
  const [comentario, editar] = useState('');
  const [propio, setPropio] = useState(null);
  const [reporte, reportar] = useState(null);
  const [estado, setEstado] = useState({});
  useEffect(() => {
    if (!puedeComentar) return;
    let vigente = true;
    api.get(ruta + '/mi-comentario', { auth: true }).then(({ comentario }) => {
      if (vigente && comentario) { setPropio(comentario.comentario_id); editar(comentario.comentario); }
    }).catch(() => {});
    return () => { vigente = false; };
  }, [ruta, puedeComentar]);
  async function enviar(e, comentarioId) {
    e.preventDefault();
    if (estado.cargando) return;
    const valor = new FormData(e.currentTarget).get(comentarioId ? 'motivo' : 'comentario');
    setEstado({ cargando: true });
    try {
      if (comentarioId) {
        await api.post('/participacion/comentarios/' + comentarioId + '/reportar', { motivo: valor }, { auth: true });
        reportar(null);
      } else {
        const guardado = await api.put(ruta + '/comentario', { comentario: valor }, { auth: true });
        setPropio(guardado.comentario_id);
        await recargar();
      }
      setEstado({ aviso: comentarioId ? 'Reporte enviado.' : 'Comentario guardado.' });
    } catch (e) { setEstado({ error: e.message }); }
  }
  async function quitar() {
    if (estado.cargando || !window.confirm('¿Eliminar tu comentario de esta propiedad?')) return;
    setEstado({ cargando: true });
    try {
      await api.delete(ruta + '/comentario', { auth: true });
      setPropio(null);
      editar('');
      await recargar();
      setEstado({ aviso: 'Comentario eliminado.' });
    } catch (e) { setEstado({ error: e.message }); }
  }
  return <section className="border-t border-gray-200 py-6" id="comentarios-propiedad">
    <h2 className="mb-3 text-xl font-bold">Comentarios de la propiedad</h2>
    {puedeComentar && <form onSubmit={e => enviar(e)} className="mb-5 space-y-2">
      <label className="block font-semibold" htmlFor="comentario-propiedad">Tu comentario</label>
      <textarea id="comentario-propiedad" name="comentario" className="w-full rounded-lg border p-3" rows={3} required maxLength={1000} value={comentario} onChange={e => editar(e.target.value)} />
      <Button type="submit" disabled={estado.cargando}>{propio ? 'Actualizar comentario' : 'Publicar comentario'}</Button>
      {propio && <button type="button" className="ml-3 text-red-700 underline" disabled={estado.cargando} onClick={quitar}>Eliminar mi comentario</button>}
    </form>}
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    {cargando && <p role="status">Cargando comentarios…</p>}
    {error && <button type="button" onClick={recargar}>No se pudieron cargar. Reintentar</button>}
    {!cargando && !error && !datos?.items.length && <p>Todavía no hay comentarios.</p>}
    <ul className="space-y-3">{datos?.items.map(item => <li key={item.comentario_id} className="rounded-lg border bg-white p-4">
      <strong>{item.autor}</strong><p className="whitespace-pre-wrap break-words">{item.comentario}</p>
      {puedeComentar && propio !== item.comentario_id && <button type="button" className="mt-2 text-sm underline" onClick={() => reportar(item.comentario_id)}>Reportar comentario</button>}
      {reporte === item.comentario_id && <form onSubmit={e => enviar(e, item.comentario_id)} className="mt-2 space-y-2">
        <label className="block">Motivo del reporte<textarea name="motivo" className="block w-full rounded border p-2" required maxLength={500} /></label>
        <Button type="submit" disabled={estado.cargando}>Enviar reporte</Button>
        <button type="button" className="ml-3 underline" onClick={() => reportar(null)}>Cancelar</button>
      </form>}
    </li>)}</ul>
    <Paginator paginacion={paginacion} onPageChange={irAPagina} />
  </section>;
}
