import { Button } from '@/presentation/components/common/Button';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { activarPromocion, cancelarPromocion, fetchPlanesPromocion, getHistorialPromocionByCuarto, recargarPuntos } from '@/infrastructure/services/puntos.service';
import RecargaHistorialModal from '../RecargaHistorialModal';
import HistoryModal from '../HistoryModal';

const boton = 'w-full rounded-xl bg-secondary px-4 py-3 text-sm font-bold text-white disabled:opacity-40';

function Planes({ cuarto, saldo, guardar, ocupado }) {
  const [planes, setPlanes] = useState(null);
  const [plan, elegir] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    fetchPlanesPromocion().then(r => setPlanes(r.planes)).catch(e => setError(e.message));
  }, []);
  if (error) return <p role="alert">{error}</p>;
  if (!planes) return <p>Cargando planes…</p>;
  if (!planes.length) return <p>No hay planes disponibles.</p>;
  const renovar = cuarto.estado === 'Activa';
  return <div className="space-y-3">
{import.meta.env.DEV && <div className="my-3 flex flex-wrap gap-3 text-xs font-semibold underline"><a href="/legal/advertising" target="_blank" rel="noreferrer">Publicidad · Borrador</a><a href="/legal/refunds" target="_blank" rel="noreferrer">Reembolsos</a></div>}
    <p className="text-sm">{renovar ? 'Los días se suman al plan activo.' : 'Elige cuánto tiempo quieres destacar tu anuncio.'}</p>
    {planes.map(p => <label key={p.plan_id} className={'flex cursor-pointer items-center gap-3 rounded-xl border p-4 ' + (plan === p ? 'border-primary bg-orange-50' : 'border-gray-200')}>
      <input type="radio" name="plan" className="accent-primary" checked={plan === p} onChange={() => elegir(p)} />
      <span className="flex-1"><strong>{p.nombre}</strong><span className="block text-xs text-gray-600">{p.duracion_dias} días</span></span>
      <strong>{p.costo_puntos} pts</strong>
    </label>)}
    <p className="text-sm">{saldo.error ? 'Saldo no disponible' : 'Saldo disponible · ' + saldo.puntos + ' puntos'}</p>
    {plan && plan.costo_puntos > saldo.puntos && <p className="text-sm text-red-700">Te faltan {plan.costo_puntos - saldo.puntos} puntos. Recarga para continuar.</p>}
    <Button disabled={ocupado || !plan || saldo.error || saldo.cargando || plan.costo_puntos > saldo.puntos} className={boton}
      onClick={() => guardar(() => activarPromocion({ cuarto_id: cuarto.cuarto_id, plan_id: plan.plan_id }))}>
      {renovar ? 'Renovar' : 'Activar'}{plan && ' por ' + plan.costo_puntos + ' puntos'}
    </Button>
  </div>;
}

function Recarga({ guardar, ocupado }) {
  const [monto, cambiar] = useState('');
  return <form className="space-y-4" onSubmit={e => {
    e.preventDefault();
    guardar(() => recargarPuntos({ monto_soles: Number(monto) }));
  }}>
    <p className="rounded-lg bg-orange-50 p-3 text-sm text-orange-900">Recarga de prueba. Se acreditan puntos en tu cuenta sin realizar un cobro.</p>
    <label className="block text-sm font-semibold">Monto en soles
      <input required type="number" min="0.50" max="99999999.99" step="0.01" placeholder="0.00" value={monto} onChange={e => cambiar(e.target.value)} className="mt-2 block w-full rounded-lg border border-gray-200 p-3" />
    </label>
    <p className="text-sm">Cada sol equivale a 2 puntos. Solo se acreditan puntos enteros.</p>
    <button disabled={ocupado || Number(monto) < 0.5} className={boton}>Recargar {Math.max(0, Math.floor(Number(monto) * 2))} puntos</button>
  </form>;
}

export default function SidebarRight({ tipo, cuarto, saldo, cerrar, completar }) {
  const modal = useRef(null);
  const [ocupado, bloquear] = useState(false);
  const [error, setError] = useState('');
  const consultar = useCallback(params => getHistorialPromocionByCuarto(cuarto.cuarto_id, params), [cuarto]);
  const titulo = { plan: 'Planes de promoción', cancelar: 'Finalizar promoción', historial: 'Historial de promociones', recargas: 'Mis recargas', recargar: 'Recargar puntos' };
  useEffect(() => {
    const nodo = modal.current;
    nodo.showModal();
    return () => nodo.close();
  }, []);
  async function guardar(operacion) {
    bloquear(true);
    setError('');
    try {
      const respuesta = await operacion();
      completar(respuesta);
    } catch (e) {
      setError(e.message);
      bloquear(false);
    }
  }
  return <dialog ref={modal} aria-labelledby="titulo-promocion" onCancel={e => { e.preventDefault(); if (!ocupado) cerrar(); }}
    className="m-auto max-h-[90dvh] w-[94vw] max-w-lg rounded-2xl bg-white text-secondary shadow-xl backdrop:bg-slate-950/60">
    <header className="flex items-center justify-between gap-3 bg-secondary p-5 text-white">
      <div><h2 id="titulo-promocion" className="text-xl font-bold">{titulo[tipo]}</h2>{cuarto && <p className="text-sm text-orange-200">{cuarto.nombre} · N.º {cuarto.n_cuarto}</p>}</div>
      <button disabled={ocupado} onClick={cerrar} aria-label="Cerrar" className="p-2"><FiX size={20} /></button>
    </header>
    <div className="p-5">
      {tipo === 'recargas' && <RecargaHistorialModal />}
      {tipo === 'historial' && <HistoryModal consultar={consultar} />}
      {tipo === 'recargar' && <Recarga guardar={guardar} ocupado={ocupado} />}
      {tipo === 'plan' && <Planes cuarto={cuarto} saldo={saldo} guardar={guardar} ocupado={ocupado} />}
      {tipo === 'cancelar' && <>
        <p className="mb-5">El anuncio dejará de estar destacado de inmediato. Los puntos utilizados no se devuelven.</p>
        <button className={boton + ' bg-red-700'} disabled={ocupado} onClick={() => guardar(() => cancelarPromocion(cuarto.promocion_id))}>Confirmar finalización</button>
      </>}
      {ocupado && <p role="status" className="mt-3">Guardando…</p>}
      {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
    </div>
  </dialog>;
}
