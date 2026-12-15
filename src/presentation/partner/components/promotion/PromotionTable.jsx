import { FiEye, FiHome, FiMinusCircle, FiPlusSquare, FiRotateCcw } from 'react-icons/fi';
import { FaHourglassHalf } from 'react-icons/fa';
import { fotoPublica } from '@/shared/fotos';
import '../../ims.css';

const columnas = ['Imagen', 'N.º', 'Piso', 'Estado', 'Promoción', 'Plan', 'Fecha inicial', 'Fecha final', 'Días restantes', 'Opciones'];
const fecha = iso => iso?.slice(0, 10).split('-').reverse().join('/') || '—';

function Estado({ positivo, children }) {
  return <span className={'ims-punto ' + (positivo ? 'ims-punto-si' : 'ims-punto-no')}>{children}</span>;
}

export function PromotionTable({ cuartos, abrir }) {
  return <div className="ims-tabla">
    <h2>Inmuebles</h2>
    <p className="px-5 pb-3 text-sm text-[#676460] lg:hidden">Desliza para ver las opciones →</p>
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla de inmuebles">
    <table>
      <caption className="sr-only">Inmuebles</caption>
      <thead><tr>{columnas.map(t => <th key={t} scope="col" >{t}</th>)}</tr></thead>
      <tbody>
        {cuartos.map(c => {
          const activa = c.estado === 'Activa';
          const acciones = [
            ['Promocionar', FiPlusSquare, 'plan', activa],
            ['Finalizar', FiMinusCircle, 'cancelar', !activa],
            ['Renovar', FiRotateCcw, 'plan', !activa],
            ['Ver historial', FiEye, 'historial', false],
          ];
          return <tr key={c.cuarto_id}>
            <td title={[c.nombre, c.direccion].filter(Boolean).join(' · ')}>
              <span className="sr-only">{c.nombre}</span>
              <div className="ims-tabla-foto">
                {c.portada ? <img src={fotoPublica(c.portada, c.cuarto_id)} loading="lazy" alt="" className="size-full object-cover" /> : <FiHome size={20} />}
              </div>
            </td>
            <td className="font-medium">{c.n_cuarto ?? '—'}</td><td>{c.n_piso ?? '—'}</td>
            <td><Estado positivo={c.disponibilidad}>{c.disponibilidad ? 'Disponible' : 'Ocupado'}</Estado></td>
            <td><Estado positivo={activa}>{c.estado || 'Inactiva'}</Estado></td>
            <td>{c.nombre_plan || '—'}</td><td>{fecha(c.fecha_inicio)}</td><td>{fecha(c.fecha_fin)}</td>
            <td><span className="inline-flex items-center gap-2"><FaHourglassHalf className={activa ? 'text-[#b84609]' : 'text-[#c9c4bd]'} />{activa ? c.dias : 0} {activa && c.dias === 1 ? 'día' : 'días'}</span></td>
            <td><div className="flex">
              {acciones.map(([nombre, Icono, tipo, desactivado]) => <button key={nombre} title={nombre} disabled={desactivado}
                className="ims-accion"
                onClick={() => abrir(tipo, c)}><Icono size={16} /><span className="sr-only">{nombre}</span></button>)}
            </div></td>
          </tr>;
        })}
      </tbody>
    </table></div>
  </div>;
}
