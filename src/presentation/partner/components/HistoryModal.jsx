import { FiArrowDownLeft, FiArrowUpRight, FiInbox } from 'react-icons/fi';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import Paginator from '@/presentation/components/common/Paginator';
import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import '../ims.css';
import { regionActiva } from '@/i18n';
import { tp } from '@/i18n/panel';

const dia = (valor) => valor.slice(0, 10).split('-').reverse().join('/');

const momento = (valor) =>
  new Date(valor).toLocaleString(regionActiva(), {
    day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima',
  });

// sin estado es una recarga anterior a la confirmacion de pagos: ya estaba acreditada
const SIN_ACREDITAR = { Pendiente: 'Por confirmar', Rechazada: 'Rechazada' };

export default function HistoryModal({ consultar, recargas = false }) {
  const { datos, cargando, error, recargar, paginacion, irAPagina } = usePaginado(consultar, { porPagina: 8, desplazar: false });

  if (cargando) return <SkeletonFilas label={tp('Cargando movimientos')} filas={4} />;
  if (error) {
    return (
      <div className="ims-modal-vacio">
        <p>{tp('No se pudo consultar el historial.')}</p>
        <button onClick={recargar} className="font-medium text-teja underline underline-offset-4">{tp('Reintentar')}</button>
      </div>
    );
  }

  const filas = recargas ? datos.recargas : datos.historial;
  if (!filas.length) {
    return (
      <div className="ims-modal-vacio">
        <FiInbox size={30} aria-hidden />
        <p>{recargas ? tp('Todavía no has depositado puntos.') : tp('Este cuarto no se ha promocionado todavía.')}</p>
      </div>
    );
  }

  return (
    <>
      <ul>
        {filas.map((f) => (
          <li key={f.recarga_id ?? f.promocion_id} className="ims-movimiento">
            <span className={'ims-movimiento-icono ' + (recargas && !SIN_ACREDITAR[f.estado] ? 'ims-movimiento-entra' : 'ims-movimiento-sale')} aria-hidden>
              {recargas ? <FiArrowDownLeft size={18} /> : <FiArrowUpRight size={18} />}
            </span>
            <span className="ims-movimiento-texto">
              <strong>{recargas ? tp('Depósito de S/ {{monto}}', { monto: f.monto_soles }) : f.nombre_plan}</strong>
              <small>{recargas ? [tp(SIN_ACREDITAR[f.estado]), momento(f.fecha_recarga)].filter(Boolean).join(' · ') : tp('{{desde}} al {{hasta}}', { desde: dia(f.fecha_inicio), hasta: dia(f.fecha_fin) })}</small>
            </span>
            <span className={'ims-movimiento-puntos ' + (recargas && !SIN_ACREDITAR[f.estado] ? 'ims-movimiento-mas' : 'ims-movimiento-menos')}>
              {tp('{{puntos}} pts', { puntos: recargas ? (SIN_ACREDITAR[f.estado] ? '' : '+') + f.puntos_obtenidos : '−' + f.puntos_utilizados })}
            </span>
          </li>
        ))}
      </ul>
      <Paginator paginacion={paginacion} onPageChange={irAPagina} mostrarTotal={false} />
    </>
  );
}
