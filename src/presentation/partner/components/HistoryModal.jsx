import { usePaginado } from '@/presentation/hooks/usePaginado';
import Paginator from '@/presentation/components/common/Paginator';

const fecha = valor => valor.slice(0, 10).split('-').reverse().join('/');

export default function HistoryModal({ consultar, recargas = false }) {
  const { datos, cargando, error, recargar, paginacion, irAPagina } = usePaginado(consultar, { porPagina: 8, desplazar: false });
  if (cargando) return <p role="status">Cargando movimientos…</p>;
  if (error) return <button onClick={recargar} className="underline">Reintentar consulta</button>;
  const filas = recargas ? datos.recargas : datos.historial;
  if (!filas.length) return <p className="py-6 text-center text-gray-500">Todavía no hay movimientos.</p>;
  return <>
    <ul className="divide-y divide-gray-100">
      {filas.map(f => <li key={f.recarga_id ?? f.promocion_id} className="flex items-center justify-between gap-3 py-3 text-sm">
        <div>
          <strong>{recargas ? 'S/ ' + f.monto_soles : f.nombre_plan}</strong>
          <p className="text-xs text-gray-500">{recargas ? new Date(f.fecha_recarga).toLocaleString('es-PE', { timeZone: 'America/Lima' }) : fecha(f.fecha_inicio) + ' – ' + fecha(f.fecha_fin)}</p>
        </div>
        <strong className={recargas ? 'text-emerald-700' : ''}>{recargas ? '+' + f.puntos_obtenidos : '−' + f.puntos_utilizados} pts</strong>
      </li>)}
    </ul>
    <div className="overflow-x-auto"><Paginator paginacion={paginacion} onPageChange={irAPagina} mostrarTotal={false} /></div>
  </>;
}
