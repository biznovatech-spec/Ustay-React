import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MdOutlineHome } from 'react-icons/md';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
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
  const icono = 'grid size-7 place-items-center rounded border border-gray-400 text-sm hover:bg-gray-100';

  async function ejecutar(borrar) {
    const confirmarCuartos = confirmar === 2;
    setConfirmar(false);
    setOcupado(true);
    setError('');
    try {
      await (borrar ? deleteProperty(id, confirmarCuartos) : solicitarVerificacion(id));
      await onCambio(borrar);
    } catch (e) {
      if (borrar && e.status === 409 && !confirmarCuartos && e.message?.includes('tiene cuartos')) {
        setConfirmar(2);
      } else {
        setError(e.message || 'No se pudo completar la operación');
      }
    } finally {
      setOcupado(false);
    }
  }

  return (
    <article className="flex h-[406px] w-full min-w-0 max-w-[325px] flex-col rounded bg-white text-gray-900 shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-md">
      <Link to={'/IMS/property/' + id} className="group block" aria-label={'Ver detalle de ' + titulo}>
        <div className="relative grid h-[178px] place-items-center overflow-hidden rounded-t bg-slate-100">
          {foto && !sinFoto ? (
            <img src={foto} alt="" loading="lazy" onError={() => setSinFoto(true)}
              className="absolute inset-0 size-full object-cover transition-transform group-hover:scale-105" />
          ) : <MdOutlineHome className="text-6xl text-slate-400" />}
          <span className="absolute left-3.5 top-3.5 grid size-7 place-items-center rounded-full border-2 border-white bg-black/45 text-sm font-semibold text-white">{numero}</span>
        </div>
        <h2 className="mx-[26px] mt-4 truncate text-center text-[13px] font-bold leading-5 group-hover:underline">{titulo}</h2>
      </Link>
      <div className="flex min-h-0 flex-1 flex-col px-[26px] pb-3 pt-3 text-[13px] leading-5">
        <p className="line-clamp-2 min-h-10 break-words text-gray-600"><strong className="text-gray-900">Dirección: </strong>{direccion || direccion_completa || 'Sin dirección'}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2">
          <span><strong>N.º de pisos: </strong>{n_pisos ?? '—'}</span>
          <span className="rounded bg-slate-100 px-2 font-semibold text-slate-700">Cuartos: {propiedad.total_cuartos ?? '—'}</span>
        </div>
        <div className="my-1 min-h-0 overflow-y-auto text-xs">
        {estado === 'Rechazado' && motivo_rechazo && <p className="break-words text-red-700">{motivo_rechazo}</p>}
        {error && <p role="alert" className="break-words text-red-700">{error}</p>}
        </div>
        <div className="mt-auto flex shrink-0 items-center gap-2">
          {(solicitar || estado === 'Verificado') && <Link aria-label="Editar" title="Editar" className={icono} to={'/IMS/property/editar-propiedad/' + id}><FiEdit2 /></Link>}
          {solicitar && <>
            <button aria-label="Eliminar" title="Eliminar" className={icono + ' hover:text-red-700'} disabled={ocupado} onClick={() => setConfirmar(1)}><FiTrash2 /></button>
            <button disabled={ocupado} onClick={() => ejecutar(false)} className="ml-auto rounded bg-gray-900 px-3 py-1 font-semibold text-white hover:bg-gray-700 disabled:opacity-60">
              {ocupado ? 'Procesando…' : estado === 'Rechazado' ? 'Reenviar' : 'Verificar'}
            </button>
          </>}
          {estado === 'Pendiente' && <span className="ml-auto rounded bg-gray-500 px-3 py-1 text-white">En revisión</span>}
        </div>
        <div className="mt-2.5 border-t border-gray-200 pt-2.5 text-center">Estado: <strong className={colores[estado]}>{estado}</strong></div>
      </div>
      <ConfirmModal visible={confirmar} title={confirmar === 2 ? 'Confirmar eliminación de cuartos' : 'Eliminar ' + titulo}
        message={confirmar === 2
          ? 'Esta propiedad tiene cuartos. ¿Estás seguro de que quieres eliminar la propiedad y todos sus cuartos? Esta acción es irreversible.'
          : '¿Quieres eliminar esta propiedad? Esta acción es irreversible.'}
        confirmLabel={confirmar === 2 ? 'Eliminar propiedad y cuartos' : 'Eliminar'} onClose={() => setConfirmar(false)}
        onConfirm={() => confirmar === 1 && Number(propiedad.total_cuartos) > 0 ? setConfirmar(2) : ejecutar(true)} />
    </article>
  );
}
