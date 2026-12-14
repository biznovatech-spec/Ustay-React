import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiImage, FiTrash2 } from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import { deleteRoom } from '@/infrastructure/services/room.service';
import ConfirmModal from '../ConfirmModal';

const accion = 'relative grid size-7 place-items-center rounded border border-secondary transition-colors hover:bg-gray-100';

export default function RoomCard({ cuarto, avisar, onDeleted }) {
  const [confirmar, mostrar] = useState(false);
  const [ocupado, bloquear] = useState(false);
  const [fallo, marcarFallo] = useState(false);
  const { cuarto_id: id, nombre, n_piso: piso, valoracion, promocion } = cuarto;
  const foto = cuarto.foto || cuarto.fotos?.[0] || cuarto.foto_propiedad;
  const disponible = Number(cuarto.disponibilidad) === 1;
  const nota = Number(valoracion);

  async function eliminar() {
    mostrar(false);
    bloquear(true);
    try {
      await deleteRoom(id);
      avisar({ tipo: 'success', mensaje: 'Cuarto eliminado correctamente' });
      onDeleted();
    } catch (error) {
      avisar({ tipo: 'error', mensaje: error.message || 'No se pudo eliminar el cuarto.' });
      bloquear(false);
    }
  }

  return <>
    <article className="relative flex h-[406px] w-full min-w-0 max-w-[325px] flex-col overflow-hidden rounded bg-white text-[13px] shadow-md transition-shadow hover:shadow-lg">
      <div className="relative grid h-[178px] shrink-0 place-items-center bg-gray-100">
        {foto && !fallo
          ? <img src={foto} loading="lazy" onError={() => marcarFallo(true)} alt="" className="absolute inset-0 size-full object-cover" />
          : <FiImage size={32} className="text-gray-400" />}
        {piso != null && <span title={'Piso ' + piso} className="absolute left-3.5 top-3.5 grid size-7 place-items-center rounded-full border-2 border-white bg-black/30 text-sm font-medium text-white">
          <span className="sr-only">Piso </span>{piso}
        </span>}
      </div>
      <div className="flex flex-1 flex-col px-[26px] pt-4">
        <h2 className="truncate text-center font-bold leading-5">
          <Link className="after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-primary"
            title={nombre} to={'/IMS/room/' + id}>{nombre || 'Cuarto ' + cuarto.n_cuarto}</Link>
        </h2>
        <div className="my-2 h-5">
          {promocion?.estado === 'Activa' && <span className="inline-flex h-5 items-center rounded-sm bg-yellow-500 px-2 text-[11px] font-bold uppercase text-white shadow-sm">Destacado</span>}
        </div>
        <dl className="space-y-1 leading-5">
          {[['Tipo', cuarto.tipo_cuarto || 'Cuarto'], ['Precio', 'S/ ' + cuarto.precio], ['Periodo', cuarto.periodo || cuarto.propiedad?.periodo || 'No especificado']].map(([campo, valor]) =>
            <div key={campo} className="flex gap-1.5"><dt className="font-semibold">{campo}:</dt><dd className="truncate">{valor}</dd></div>)}
        </dl>
        <div className="mt-2 flex items-center gap-2">
          <Link to={'/IMS/room/editar-cuarto/' + id} title="Editar" aria-label={'Editar ' + nombre} className={accion}><FiEdit2 size={14} /></Link>
          <button title="Eliminar" aria-label={'Eliminar ' + nombre} className={accion} disabled={ocupado} onClick={() => mostrar(true)}><FiTrash2 size={14} /></button>
          <span className="ml-auto flex items-center gap-1.5"><span className="sr-only">Valoración </span>{nota > 0 ? nota : '—'}<FaStar className="text-orange-500" /></span>
        </div>
        <p className="mt-2.5 border-t border-gray-200 pt-2.5 text-center font-medium">Estado: <span className={disponible ? 'text-green-600' : 'text-red-600'}>{disponible ? 'Disponible' : 'No disponible'}</span></p>
      </div>
    </article>
    <ConfirmModal visible={confirmar} onClose={() => mostrar(false)} onConfirm={eliminar}
      title="¿Eliminar este cuarto?" message={nombre} confirmLabel="Sí, eliminar" />
  </>;
}
