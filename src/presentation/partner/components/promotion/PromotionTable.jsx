import { FiClock, FiEye, FiHome, FiMinusCircle, FiPlusSquare, FiRotateCcw } from 'react-icons/fi';
import { fotoPublica } from '@/shared/fotos';
import '../../ims.css';
import { cuantos, tp } from '@/i18n/panel';

const columnas = ['Imagen', 'N.º', 'Piso', 'Estado', 'Promoción', 'Plan', 'Fecha inicial', 'Fecha final', 'Días restantes', 'Opciones'];
const fecha = iso => iso?.slice(0, 10).split('-').reverse().join('/') || '—';

function Estado({ positivo, children }) {
  return <span className={'ims-punto ' + (positivo ? 'ims-punto-si' : 'ims-punto-no')}>{children}</span>;
}

export function PromotionTable({ cuartos, abrir }) {
  return <div className="ims-tabla">
    <h2>{tp('Inmuebles')}</h2>
    <p className="px-5 pb-3 text-sm text-suave lg:hidden">{tp('Desliza para ver las opciones →')}</p>
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={tp('Tabla de inmuebles')}>
    <table>
      <caption className="sr-only">{tp('Inmuebles')}</caption>
      <thead><tr>{columnas.map(t => <th key={t} scope="col">{tp(t)}</th>)}</tr></thead>
      <tbody>
        {cuartos.map(c => {
          const activa = c.estado === 'Activa';
          const acciones = [
            [tp('Promocionar'), FiPlusSquare, 'plan', activa],
            [tp('Finalizar'), FiMinusCircle, 'cancelar', !activa],
            [tp('Renovar'), FiRotateCcw, 'plan', !activa],
            [tp('Ver historial'), FiEye, 'historial', false],
          ];
          return <tr key={c.cuarto_id}>
            <td title={[c.nombre, c.direccion].filter(Boolean).join(' · ')}>
              <span className="sr-only">{c.nombre}</span>
              <div className="ims-tabla-foto">
                {c.portada ? <img src={fotoPublica(c.portada, c.cuarto_id)} loading="lazy" alt="" className="size-full object-cover" /> : <FiHome size={20} />}
              </div>
            </td>
            <td className="font-medium">{c.n_cuarto ?? '—'}</td><td>{c.n_piso ?? '—'}</td>
            <td><Estado positivo={c.disponibilidad}>{c.disponibilidad ? tp('Disponible') : tp('Ocupado')}</Estado></td>
            <td><Estado positivo={activa}>{tp(c.estado || 'Inactiva')}</Estado></td>
            <td>{c.nombre_plan || '—'}</td><td>{fecha(c.fecha_inicio)}</td><td>{fecha(c.fecha_fin)}</td>
            <td><span className="inline-flex items-center gap-2"><FiClock className={activa ? 'text-teja' : 'text-borde'} />{cuantos(activa ? c.dias : 0, '{{n}} día', '{{n}} días')}</span></td>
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
