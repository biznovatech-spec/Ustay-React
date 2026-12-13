import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MdOutlineModeEdit, MdOutlineHome } from 'react-icons/md';
import { PiTrash } from 'react-icons/pi';
import { deleteProperty, solicitarVerificacion } from '@/infrastructure/services/property.service';
import ConfirmModal from '../ConfirmModal';
import { estadoPropiedad } from './estado';

const colores = {
  Verificado: 'text-emerald-700',
  Pendiente: 'text-amber-700',
  Rechazado: 'text-red-700',
  'No verificado': 'text-red-600',
};

export default function PropertyRoomCard({ propiedad, numero, onCambio }) {
  const { propiedad_id: id, foto, n_pisos, direccion_completa, direccion, motivo_rechazo } = propiedad;
  const estado = estadoPropiedad(propiedad.estado_verificacion);
  const solicitar = ['No verificado', 'Rechazado'].includes(estado);
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [sinFoto, setSinFoto] = useState(false);
  const titulo = propiedad.nombre || 'Propiedad ' + numero;
  const icono = 'grid size-10 place-items-center rounded border border-gray-400 text-lg hover:bg-gray-100';

  async function ejecutar(borrar) {
    setConfirmar(false);
    setOcupado(true);
    setError('');
    try {
      await (borrar ? deleteProperty(id) : solicitarVerificacion(id));
      await onCambio(borrar);
    } catch (e) {
      setError(e.message || 'No se pudo completar la operación');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <article className="flex min-w-0 flex-col rounded-lg bg-white text-gray-900 shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-md">
      <Link to={'/IMS/property/' + id} className="group block" aria-label={'Ver detalle de ' + titulo}>
        <div className="relative grid aspect-video place-items-center overflow-hidden rounded-t-lg bg-slate-100">
          {foto && !sinFoto ? (
            <img src={foto} alt="" loading="lazy" onError={() => setSinFoto(true)}
              className="absolute inset-0 size-full object-cover transition-transform group-hover:scale-105" />
          ) : <MdOutlineHome className="text-6xl text-slate-400" />}
          <span className="absolute left-4 top-4 grid size-8 place-items-center rounded-full border-2 border-white bg-black/45 text-sm font-semibold text-white">{numero}</span>
        </div>
        <h2 className="mx-5 mt-5 truncate text-center text-lg font-semibold group-hover:underline">{titulo}</h2>
      </Link>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4 text-sm">
        <p className="line-clamp-2 min-h-10 break-words text-gray-600"><strong className="text-gray-900">Dirección: </strong>{direccion_completa || direccion || 'Sin dirección'}</p>
        <p className="mb-5 mt-1"><strong>N.º de pisos: </strong>{n_pisos ?? '—'}</p>
        {estado === 'Rechazado' && motivo_rechazo && <p className="mb-3 break-words text-red-700">{motivo_rechazo}</p>}
        {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
        <div className="mt-auto flex min-h-10 flex-wrap items-center gap-3">
          {(solicitar || estado === 'Verificado') && <Link aria-label="Editar" title="Editar" className={icono} to={'/IMS/property/editar-propiedad/' + id}><MdOutlineModeEdit /></Link>}
          {solicitar && <>
            <button aria-label="Eliminar" title="Eliminar" className={icono + ' hover:text-red-700'} disabled={ocupado} onClick={() => setConfirmar(true)}><PiTrash /></button>
            <button disabled={ocupado} onClick={() => ejecutar(false)} className="ml-auto rounded bg-gray-900 px-5 py-2.5 font-semibold text-white hover:bg-gray-700 disabled:opacity-60">
              {ocupado ? 'Procesando…' : estado === 'Rechazado' ? 'Reenviar' : 'Verificar'}
            </button>
          </>}
          {estado === 'Pendiente' && <span className="ml-auto rounded bg-gray-500 px-5 py-2.5 text-white">En revisión</span>}
        </div>
        <div className="mt-5 border-t border-gray-200 pt-4 text-center">Estado: <strong className={colores[estado]}>{estado}</strong></div>
      </div>
      <ConfirmModal visible={confirmar} title={'Eliminar ' + titulo} message="También se eliminarán todos sus cuartos. Esta acción es irreversible."
        confirmLabel="Eliminar" onClose={() => setConfirmar(false)} onConfirm={() => ejecutar(true)} />
    </article>
  );
}
