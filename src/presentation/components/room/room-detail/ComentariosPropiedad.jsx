import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import Opinion from './Opinion';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Button } from '@/presentation/components/common/Button';
import { traducirError } from '@/shared/errores';

export default function ComentariosPropiedad({ id, puedeComentar }) {
  const { t } = useTranslation();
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
    if (!puedeComentar || estado.cargando) return;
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
      setEstado({ aviso: comentarioId ? 'reporteEnviado' : 'guardado' });
    } catch (e) { setEstado({ error: e.message }); }
  }
  async function quitar() {
    if (estado.cargando || !window.confirm(t('comentarios.confirmar'))) return;
    setEstado({ cargando: true });
    try {
      await api.delete(ruta + '/comentario', { auth: true });
      setPropio(null);
      editar('');
      await recargar();
      setEstado({ aviso: 'eliminado' });
    } catch (e) { setEstado({ error: e.message }); }
  }
  return <section className="border-t border-gray-200 py-6" id="comentarios-propiedad">
    <h2 className="mb-3 text-xl font-bold">{t('comentarios.titulo')}</h2>
    {puedeComentar && <form onSubmit={e => enviar(e)} className="mb-5 space-y-2">
      <label className="block font-semibold" htmlFor="comentario-propiedad">{t('comentarios.tuyo')}</label>
      <textarea id="comentario-propiedad" name="comentario" className="w-full rounded-lg border p-3" rows={3} required maxLength={1000} value={comentario} onChange={e => editar(e.target.value)} />
      <Button type="submit" disabled={estado.cargando}>{t(propio ? 'comentarios.actualizar' : 'comentarios.publicar')}</Button>
      {propio && <button type="button" className="ml-3 text-red-700 underline" disabled={estado.cargando} onClick={quitar}>{t('comentarios.eliminar')}</button>}
    </form>}
    {estado.aviso && <p role="status">{t('comentarios.' + estado.aviso)}</p>}
    {estado.error && <p role="alert" className="text-red-700">{traducirError(estado.error)}</p>}
    {cargando && !datos && <SkeletonFilas label={t('comentarios.cargando')} filas={2} alto="h-20" />}
    {error && <button type="button" onClick={recargar}>{t('comentarios.error')}</button>}
    {!cargando && !error && !datos?.items.length && <p>{t('comentarios.vacio')}</p>}
    <ul className="room-posts entra">{datos?.items.map(item => <li key={item.comentario_id}>
      <Opinion item={item} />
      {puedeComentar && propio !== item.comentario_id && <button type="button" className="mt-2 text-sm underline" onClick={() => reportar(item.comentario_id)}>{t('comentarios.reportar')}</button>}
      {puedeComentar && reporte === item.comentario_id && <form onSubmit={e => enviar(e, item.comentario_id)} className="mt-2 space-y-2">
        <label className="block">{t('comentarios.motivo')}<textarea name="motivo" className="block w-full rounded-lg border p-2" required maxLength={500} /></label>
        <Button type="submit" disabled={estado.cargando}>{t('comentarios.enviarReporte')}</Button>
        <button type="button" className="ml-3 underline" onClick={() => reportar(null)}>{t('comun.cancelar')}</button>
      </form>}
    </li>)}</ul>
    <Paginator paginacion={paginacion} onPageChange={irAPagina} />
  </section>;
}
