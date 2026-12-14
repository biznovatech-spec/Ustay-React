import { FiEye, FiHome, FiMinusCircle, FiPlusSquare, FiRotateCcw } from 'react-icons/fi';
import { FaHourglassHalf } from 'react-icons/fa';

const columnas = ['Imagen', 'N.º', 'Piso', 'Estado', 'Promoción', 'Plan', 'Fecha inicial', 'Fecha final', 'Días restantes', 'Opciones'];
const fecha = iso => iso?.slice(0, 10).split('-').reverse().join('/') || '—';

function Estado({ positivo, children }) {
  return <span className="inline-flex items-center gap-2"><span className={'size-3 rounded-full ' + (positivo ? 'bg-emerald-500' : 'bg-red-500')} />{children}</span>;
}

export function PromotionTable({ cuartos, abrir }) {
  return <div className="overflow-hidden rounded-md border border-slate-200">
    <h2 className="py-3 text-center text-sm font-bold uppercase tracking-wide">Inmuebles</h2>
    <p className="pb-2 text-center text-xs text-slate-600 lg:hidden">Desliza para ver las opciones →</p>
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla de inmuebles">
    <table className="w-full min-w-[970px] whitespace-nowrap text-center text-[13px]">
      <caption className="sr-only">Inmuebles</caption>
      <thead className="bg-slate-300 text-slate-900"><tr>{columnas.map(t => <th key={t} scope="col" className="px-2 py-3 font-semibold">{t}</th>)}</tr></thead>
      <tbody className="divide-y divide-slate-200">
        {cuartos.map(c => {
          const activa = c.estado === 'Activa';
          const acciones = [
            ['Promocionar', FiPlusSquare, 'plan', activa],
            ['Finalizar', FiMinusCircle, 'cancelar', !activa],
            ['Renovar', FiRotateCcw, 'plan', !activa],
            ['Ver historial', FiEye, 'historial', false],
          ];
          return <tr key={c.cuarto_id} className="hover:bg-slate-50 [&>td]:px-2 [&>td]:py-3">
            <td title={[c.nombre, c.direccion].filter(Boolean).join(' · ')}>
              <span className="sr-only">{c.nombre}</span>
              <div className="mx-auto grid h-14 w-20 place-items-center overflow-hidden rounded-md bg-slate-100 text-slate-500">
                {c.portada ? <img src={c.portada} loading="lazy" alt="" className="size-full object-cover" /> : <FiHome size={20} />}
              </div>
            </td>
            <td className="font-semibold">{c.n_cuarto ?? '—'}</td><td>{c.n_piso ?? '—'}</td>
            <td><Estado positivo={c.disponibilidad}>{c.disponibilidad ? 'Disponible' : 'Ocupado'}</Estado></td>
            <td><Estado positivo={activa}>{c.estado || 'Inactiva'}</Estado></td>
            <td>{c.nombre_plan || '—'}</td><td>{fecha(c.fecha_inicio)}</td><td>{fecha(c.fecha_fin)}</td>
            <td><span className="inline-flex items-center gap-2"><FaHourglassHalf className={activa ? 'text-amber-600' : 'text-slate-400'} />{activa ? c.dias : 0} {activa && c.dias === 1 ? 'día' : 'días'}</span></td>
            <td><div className="flex justify-center">
              {acciones.map(([nombre, Icono, tipo, desactivado]) => <button key={nombre} title={nombre} disabled={desactivado}
                className="rounded-md p-2 text-slate-600 enabled:hover:bg-orange-50 enabled:hover:text-primary disabled:text-slate-300"
                onClick={() => abrir(tipo, c)}><Icono size={16} /><span className="sr-only">{nombre}</span></button>)}
            </div></td>
          </tr>;
        })}
      </tbody>
    </table></div>
  </div>;
}
