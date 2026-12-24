import { useCallback, useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { Button } from '@/presentation/components/common/Button';
import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import {
  activarPromocion, cancelarPromocion, fetchPlanesPromocion,
  getHistorialPromocionByCuarto, recargarPuntos,
} from '@/infrastructure/services/puntos.service';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import RecargaHistorialModal from '../RecargaHistorialModal';
import HistoryModal from '../HistoryModal';
import '../../ims.css';

const TITULOS = {
  plan: 'Planes de promoción',
  cancelar: 'Finalizar promoción',
  historial: 'Historial de promociones',
  recargas: 'Mis recargas',
  recargar: 'Solicitar recarga',
};

function Planes({ cuarto, saldo, guardar, ocupado }) {
  const [planes, setPlanes] = useState(null);
  const [plan, elegir] = useState(null);
  const [error, setError] = useState('');
  const conClave = useClaveOperacion();

  useEffect(() => {
    fetchPlanesPromocion().then((r) => setPlanes(r.planes)).catch((e) => setError(e.message));
  }, []);

  if (error) return <p role="alert" className="ims-modal-vacio">{error}</p>;
  if (!planes) return <SkeletonFilas label="Cargando planes" />;
  if (!planes.length) return <p className="ims-modal-vacio">No hay planes disponibles.</p>;

  const renovar = cuarto.estado === 'Activa';
  const falta = plan && plan.costo_puntos > saldo.puntos;

  return (
    <div className="grid gap-3">
      <p className="text-sm text-suave">
        {renovar ? 'Los días se suman al plan activo.' : 'Elige cuánto tiempo quieres destacar tu anuncio.'}
      </p>

      {planes.map((p) => (
        <label key={p.plan_id} className={'ims-plan' + (plan === p ? ' ims-plan-elegido' : '')}>
          <input type="radio" name="plan" className="accent-naranja" checked={plan === p} onChange={() => elegir(p)} />
          <span className="flex-1"><strong>{p.nombre}</strong><small>{p.duracion_dias} días</small></span>
          <span className="ims-plan-costo">{p.costo_puntos} pts</span>
        </label>
      ))}

      <p className="text-sm text-suave">
        {saldo.error ? 'Saldo no disponible' : 'Saldo disponible · ' + saldo.puntos + ' puntos'}
      </p>
      {falta && (
        <p className="text-sm text-rojo">
          Te faltan {plan.costo_puntos - saldo.puntos} puntos. Solicita una recarga para continuar.
        </p>
      )}

      <Button
        className="w-full"
        disabled={ocupado || !plan || saldo.error || saldo.cargando || falta}
        onClick={() => guardar(() => activarPromocion(conClave({ cuarto_id: cuarto.cuarto_id, plan_id: plan.plan_id })))}
      >
        {renovar ? 'Renovar' : 'Activar'}{plan && ' por ' + plan.costo_puntos + ' puntos'}
      </Button>

      {import.meta.env.DEV && (
        <div className="flex flex-wrap gap-4 pt-1 text-xs text-suave underline underline-offset-4">
          <a href="/legal/advertising" target="_blank" rel="noreferrer">Publicidad · Borrador</a>
          <a href="/legal/refunds" target="_blank" rel="noreferrer">Reembolsos</a>
        </div>
      )}
    </div>
  );
}

function Recarga({ guardar, ocupado }) {
  const [monto, cambiar] = useState('');
  const conClave = useClaveOperacion();
  const puntos = Math.max(0, Math.floor(Number(monto) * 2));
  const atajos = [5, 15, 30, 50];

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => { e.preventDefault(); guardar(() => recargarPuntos(conClave({ monto_soles: Number(monto) }))); }}
    >
      <p className="rounded-2xl bg-papel p-4 text-sm text-teja-oscura">
        Aquí no se hace ningún cobro. Los puntos se suman a tu saldo cuando administración confirma el pago.
      </p>

      <label className="block text-sm font-medium">
        Monto en soles
        <input
          required type="number" min="0.50" max="99999999.99" step="0.01" placeholder="0.00"
          value={monto} onChange={(e) => cambiar(e.target.value)} className="ims-campo-monto"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        {atajos.map((valor) => (
          <button key={valor} type="button" onClick={() => cambiar(String(valor))}
            className="rounded-full border border-linea px-4 py-2 text-sm hover:bg-arena">
            S/ {valor}
          </button>
        ))}
      </div>

      <p className="text-sm text-suave">Cada sol equivale a 2 puntos. Solo cuentan los puntos enteros.</p>
      <button className="ui-button w-full" disabled={ocupado || Number(monto) < 0.5}>
        Solicitar {puntos} puntos
      </button>
    </form>
  );
}

export default function SidebarRight({ tipo, cuarto, saldo, cerrar, completar }) {
  const modal = useRef(null);
  const [ocupado, bloquear] = useState(false);
  const [error, setError] = useState('');
  const consultar = useCallback((params) => getHistorialPromocionByCuarto(cuarto.cuarto_id, params), [cuarto]);

  useEffect(() => {
    const nodo = modal.current;
    nodo.showModal();
    return () => nodo.close();
  }, []);

  async function guardar(operacion) {
    bloquear(true);
    setError('');
    try {
      completar(await operacion());
    } catch (e) {
      setError(e.message);
      bloquear(false);
    }
  }

  return (
    <dialog
      ref={modal} aria-labelledby="titulo-promocion" className="ims-modal"
      onCancel={(e) => { e.preventDefault(); if (!ocupado) cerrar(); }}
    >
      <header className="ims-modal-cabecera">
        <div>
          <h2 id="titulo-promocion">{TITULOS[tipo]}</h2>
          {cuarto && <p>{cuarto.nombre} · Cuarto {cuarto.n_cuarto}</p>}
        </div>
        <button disabled={ocupado} onClick={cerrar} aria-label="Cerrar"><FiX size={20} /></button>
      </header>

      <div className="ims-modal-cuerpo">
        {tipo === 'recargas' && <RecargaHistorialModal />}
        {tipo === 'historial' && <HistoryModal consultar={consultar} />}
        {tipo === 'recargar' && <Recarga guardar={guardar} ocupado={ocupado} />}
        {tipo === 'plan' && <Planes cuarto={cuarto} saldo={saldo} guardar={guardar} ocupado={ocupado} />}
        {tipo === 'cancelar' && (
          <>
            <p className="mb-5 text-sm text-suave">
              El anuncio dejará de estar destacado de inmediato. Los puntos utilizados no se devuelven.
            </p>
            <button data-variant="danger" className="ui-button w-full" disabled={ocupado}
              onClick={() => guardar(() => cancelarPromocion(cuarto.promocion_id))}>
              Confirmar finalización
            </button>
          </>
        )}
        {ocupado && <p role="status" className="mt-3 text-sm text-suave">Guardando…</p>}
        {error && <p role="alert" className="mt-3 text-sm text-rojo">{error}</p>}
      </div>
    </dialog>
  );
}
