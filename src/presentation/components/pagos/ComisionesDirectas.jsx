import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { regionActiva } from '@/i18n';
import { listarLiquidaciones, comprobanteMensual, pagarComisiones, resolverLiquidacion } from '@/infrastructure/services/pago-directo.service';
import { AdjuntarComprobante } from './Comprobante';

const estados = ['revision','vencida','pendiente','curso','pagada'];
const colores = {
  curso:'bg-sky-100 text-sky-900', pendiente:'bg-amber-100 text-amber-900',
  vencida:'bg-red-100 text-red-900', revision:'bg-indigo-100 text-indigo-900', pagada:'bg-emerald-100 text-emerald-900',
};
const dinero = (valor, moneda) => new Intl.NumberFormat(regionActiva(), { style:'currency', currency:moneda }).format(valor);
const fecha = valor => new Date(valor).toLocaleDateString(regionActiva(), { timeZone:'America/Lima' });
const boton = 'rounded-xl bg-stone-900 px-4 py-2 font-semibold text-white disabled:opacity-50';

function Periodo({ fila, admin, destino, actualizar }) {
  const { t } = useTranslation();
  const [foto, mostrar] = useState(null);
  const [error, avisar] = useState('');
  const [ocupado, esperar] = useState(false);
  const { moneda, total, mes, estado, pago_id: id } = fila;
  const formato = importe => dinero(importe,moneda);
  const mesTexto = new Date(mes+'-01T12:00:00Z').toLocaleDateString(regionActiva(), { month:'long', year:'numeric', timeZone:'America/Lima' });
  async function ejecutar(accion) {
    esperar(true);
    avisar('');
    try { await accion(); } catch (e) { avisar(e.message); } finally { esperar(false); }
  }
  async function enviar(recibo) {
    await pagarComisiones({ mes, moneda, ...recibo });
    actualizar();
  }
  function decidir(aprobar, motivo) {
    ejecutar(async () => {
      await resolverLiquidacion(id, { aprobar, motivo });
      actualizar();
    });
  }
  return <details className="rounded-2xl border border-stone-300 bg-white p-4 text-stone-900">
    <summary className="cursor-pointer">
      <span className="inline-flex w-[94%] flex-wrap items-center gap-3 align-middle">
        <strong className="capitalize">{mesTexto}</strong>
        {admin && <span>{fila.partner} · #{fila.partner_id}</span>}
        <span className={'rounded-full px-3 py-1 text-xs font-semibold '+colores[estado]}>{t('mensual.'+estado)}</span>
        <strong className="ml-auto">{formato(total)}</strong>
      </span>
    </summary>
    <div className="mt-4 grid gap-4 text-sm">
      <p>{t('mensual.vence')} {fila.vence.split('-').reverse().join('/')} · {moneda}</p>
      <ul className="divide-y divide-stone-200">
        {fila.cargos.map(c => <li key={c.reserva} className="flex items-center justify-between gap-3 py-3">
          <div>
            <strong>{c.datos?.inquilino || '#' + c.reserva}</strong> · {c.datos?.cuarto}
            <p className="text-stone-600">{fecha(c.fecha)} · #{c.reserva}
              {c.datos && <> · {formato(c.datos.alquiler)} × {c.datos.bps / 100}%</>}
            </p>
          </div>
          <strong>{formato(c.importe)}</strong>
        </li>)}
      </ul>
      {fila.anteriores?.map(a => <details key={a.id} className="rounded-xl bg-stone-100 p-3">
        <summary className="cursor-pointer">{t('recibo.motivo')} · {fecha(a.fecha)} · {a.operacion}</summary>
        <p>{a.motivo} · Admin #{a.admin}</p>
      </details>)}
      {fila.motivo && <p className="rounded-lg bg-red-50 p-3 text-red-900">{t('recibo.motivo')} · {fila.motivo}</p>}
      {id && <div className="space-y-2">
        <p>{t('recibo.operacion')} {fila.operacion} · {fecha(fila.enviado_en)}</p>
        {fila.revisado_en && <p>{t('mensual.revisado')} {fecha(fila.revisado_en)} · Admin #{fila.administrador_id}</p>}
        <button type="button" disabled={ocupado} className="underline" onClick={() => ejecutar(async () =>
          mostrar(foto ? null : await comprobanteMensual(admin,id)))}>
          {t(foto ? 'recibo.ocultar' : 'recibo.ver')}
        </button>
        {foto && <img alt={t('recibo.titulo')} className="max-w-full rounded-xl md:max-w-md" src={foto.imagen} />}
      </div>}
      {!admin && ['pendiente','vencida'].includes(estado) && <>
        <p className="whitespace-pre-line rounded-xl bg-stone-100 p-3">{destino || t('mensual.sinDestino')}</p>
        <AdjuntarComprobante liquidar={enviar} alquiler={total} moneda={moneda} />
      </>}
      {admin && estado === 'revision' && foto && <>
        <form className="flex flex-wrap items-center gap-3" onSubmit={e => { e.preventDefault(); decidir(true); }}>
          <label><input type="checkbox" required /> {t('mensual.verifique', { importe:formato(total) })}</label>
          <button className={boton} disabled={ocupado}>{t('mensual.aprobar')}</button>
        </form>
        <form className="grid gap-2" onSubmit={e => { e.preventDefault(); decidir(false,new FormData(e.currentTarget).get('motivo')); }}>
          <label className="grid gap-1">{t('recibo.motivo')}
            <textarea className="rounded-xl border p-2" name="motivo" maxLength={300} required />
          </label>
          <button className="justify-self-start rounded-xl border px-4 py-2" disabled={ocupado}>{t('recibo.rechazar')}</button>
        </form>
      </>}
      {error && <p role="alert">{error}</p>}
    </div>
  </details>;
}

export default function ComisionesDirectas({ admin = false }) {
  const { t } = useTranslation();
  const { hash, key } = useLocation();
  const [abierto, abrir] = useState(admin || hash === '#comisiones');
  useEffect(() => {
    if (hash === '#comisiones') {
      abrir(true);
      document.getElementById('comisiones')?.scrollIntoView?.({ block:'start' });
    }
  },[hash,key]);
  const [version, cambiar] = useState(0);
  const [datos, cargar] = useState(null);
  const [error, avisar] = useState('');
  const [estado, filtrar] = useState('');
  const [busqueda, buscar] = useState('');
  const actualizar = () => cambiar(v => v+1);
  useEffect(() => {
    if (!abierto) return;
    let activo = true;
    listarLiquidaciones(admin).then(res => {
      if (activo) { cargar(res); avisar(''); }
    }).catch(e => { if (activo) avisar(e.message); });
    return () => { activo = false; };
  }, [admin,abierto,version,key]);
  const filas = (datos?.meses || []).filter(m => !admin ||
    (m.partner+' '+m.partner_id).toLowerCase().includes(busqueda.toLowerCase().trim()));
  const visibles = filas.filter(m => !estado || m.estado === estado);
  return <section id="comisiones" aria-label={t('directos.comisiones')} className="my-4 space-y-4">
    {!admin && <button type="button" className={boton} aria-expanded={abierto} onClick={() => abrir(!abierto)}>{t('directos.comisiones')}</button>}
    {abierto && <>
      <div className="flex flex-wrap gap-3">
        {admin && <input className="rounded-lg border p-2" type="search" placeholder={t('mensual.buscar')} aria-label={t('mensual.buscar')}
          value={busqueda} onChange={e => buscar(e.target.value)} />}
        <select className="rounded-lg border p-2" aria-label={t('mensual.todos')} value={estado} onChange={e => filtrar(e.target.value)}>
          <option value="">{t('mensual.todos')}</option>
          {estados.map(e => <option key={e} value={e}>{t('mensual.'+e)}</option>)}
        </select>
        <button className="underline" type="button" onClick={actualizar}>{t('mensual.actualizar')}</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {!datos && !error && <p role="status">{t('directos.cargando')}</p>}
      {datos && <div className="grid gap-3 sm:grid-cols-3">
        {['deuda','revision','curso'].map(tipo => {
          const montos = filas.filter(f => tipo === 'deuda' ? ['pendiente','vencida'].includes(f.estado) : f.estado === tipo);
          return <div key={tipo} className="rounded-2xl bg-stone-100 p-4 text-stone-900">
            <p className="text-sm">{t('mensual.'+tipo)}</p>
            {Array.from(new Set(montos.map(m => m.moneda))).map(moneda =>
              <strong key={moneda} className="block text-xl">{dinero(montos.filter(f => f.moneda === moneda)
                .reduce((s,f) => s+Math.round(Number(f.total)*100),0)/100,moneda)}</strong>)}
            {!montos.length && <strong>—</strong>}
          </div>;
        })}
      </div>}
      {datos && !visibles.length && <p>{t('directos.sinComisiones')}</p>}
      {visibles.map(f => <Periodo key={[f.partner_id,f.mes,f.moneda,f.pago_id,f.estado].join('-')} fila={f} admin={admin}
        destino={datos.destinos?.[f.moneda]} actualizar={actualizar} />)}
    </>}
  </section>;
}
