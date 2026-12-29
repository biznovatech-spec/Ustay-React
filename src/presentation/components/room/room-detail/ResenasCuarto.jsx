import { Paginator } from '../../common/Paginator';
import Opinion from './Opinion';
import { ResumenResenas } from './Confianza';
import { FiStar } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { guardarResena, fetchMiResena, eliminarResena } from '@/infrastructure/services/room.service';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Button } from '@/presentation/components/common/Button';
import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import { traducirError } from '@/shared/errores';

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
      alGuardar?.(valoracion, propia ? 0 : 1);
      await recargar();
      abrir(false);
      notificar({ aviso: 'guardada' });
    } catch (e) { notificar({ error: e.message }); }
  }
  async function quitar() {
    if (estado.cargando || !window.confirm(t('resenas.confirmar'))) return;
    notificar({ cargando: true });
    try {
      const { valoracion } = await eliminarResena(id);
      setPropia(false);
      editar({ calificacion: '', comentario: '' });
      alGuardar?.(valoracion, -1);
      if (pagina > 1) irAPagina(1);
      else await recargar();
      abrir(false);
      notificar({ aviso: 'eliminada' });
    } catch (e) { notificar({ error: e.message }); }
  }
  return <section className="space-y-3 border-t py-5">
    <h2 className="text-lg font-bold">{t('resenas.titulo')}</h2>
    <ResumenResenas resumen={datos?.resumen} total={datos?.paginacion?.total} />
    {puedeResenar && !abierto && <Button type="button" onClick={() => abrir(true)}>
      {t(propia ? 'resenas.editar' : 'resenas.agregar')}
    </Button>}
    {puedeResenar && abierto && <form onSubmit={enviar} className="space-y-2">
      <fieldset>
        <legend>{t('resenas.calificacion')}</legend>
        <div className="room-stars">{[1, 2, 3, 4, 5].map(n =>
          <label key={n}>
            <input className="sr-only" type="radio" name="calificacion" value={n}
              aria-label={t('cuartos.puntuar', { valor: n })} required
              checked={Number(form.calificacion) === n}
              onChange={e => editar({ ...form, calificacion: e.target.value })} />
            <FiStar aria-hidden color={n <= Number(form.calificacion) ? 'var(--naranja)' : 'var(--tenue)'}
              fill={n <= Number(form.calificacion) ? 'var(--ambar)' : 'none'} />
          </label>
        )}</div>
      </fieldset>
      <label className="block">{t('resenas.comentario')}<textarea className="block w-full rounded-lg border p-2" maxLength={500}
        value={form.comentario} onChange={e => editar({ ...form, comentario: e.target.value })} /></label>
      <Button type="submit" disabled={estado.cargando}>{t(propia ? 'resenas.actualizar' : 'resenas.guardar')}</Button>
      <button type="button" className="ml-3 underline" disabled={estado.cargando} onClick={() => abrir(false)}>{t('comun.cancelar')}</button>
      {propia && <button type="button" className="ml-3 text-red-700 underline" disabled={estado.cargando} onClick={quitar}>{t('resenas.eliminar')}</button>}
    </form>}
    {estado.aviso && <p role="status">{t('resenas.' + estado.aviso)}</p>}
    {estado.error && <p role="alert">{traducirError(estado.error)}</p>}
    {cargando && !datos && <SkeletonFilas label={t('resenas.cargando')} filas={2} alto="h-20" />}
    {error && <button onClick={recargar}>{t('resenas.reintentar')}</button>}
    {!cargando && !error && !datos?.items.length && <p>{t('resenas.vacio')}</p>}
    <ul className="room-posts entra">{datos?.items.map(item => <li key={item.resena_id}>
      <Opinion item={item} />
    </li>)}</ul>
    <Paginator paginacion={paginacion} onPageChange={irAPagina} />
  </section>;
}
