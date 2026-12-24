import { simbolo } from '@/shared/moneda';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiImage, FiStar, FiTrash2 } from 'react-icons/fi';
import { deleteRoom } from '@/infrastructure/services/room.service';
import { liberarReserva } from '@/infrastructure/services/chat.service';
import { fotoPublica } from '@/shared/fotos';
import ConfirmModal from '../ConfirmModal';
import { ConfigurarTarifa } from '@/presentation/components/pagos/ConfigurarTarifa';
import '../../ims.css';
import { tp } from '@/i18n/panel';

export default function RoomCard({ cuarto, avisar, onDeleted }) {
  const [confirmar, mostrar] = useState(false);
  const [ocupado, bloquear] = useState(false);
  const [fallo, marcarFallo] = useState(false);
  const [liberando, bloquearLiberar] = useState(false);
  const reserva = cuarto.reserva;
  const { cuarto_id: id, nombre, n_piso: piso, valoracion, promocion } = cuarto;
  const foto = fotoPublica(cuarto.foto || cuarto.fotos?.[0] || cuarto.foto_propiedad, id);
  const disponible = Number(cuarto.disponibilidad) === 1;
  const nota = Number(valoracion);
  const titulo = nombre || tp('Cuarto {{n}}', { n: cuarto.n_cuarto });
  const periodo = cuarto.periodo || cuarto.propiedad?.periodo;

  // liberar devuelve el cuarto al catalogo cuando la reserva se cae
  async function liberar() {
    bloquearLiberar(true);
    try {
      await liberarReserva(reserva.reserva_id);
      avisar({ tipo: 'success', mensaje: tp('El cuarto vuelve a estar disponible') });
      onDeleted();
    } catch (error) {
      avisar({ tipo: 'error', mensaje: error.message || tp('No se pudo liberar el cuarto.') });
      bloquearLiberar(false);
    }
  }

  async function eliminar() {
    mostrar(false);
    bloquear(true);
    try {
      await deleteRoom(id);
      avisar({ tipo: 'success', mensaje: tp('Cuarto eliminado correctamente') });
      onDeleted();
    } catch (error) {
      avisar({ tipo: 'error', mensaje: error.message || tp('No se pudo eliminar el cuarto.') });
      bloquear(false);
    }
  }

  return <>
    <article className="ims-card">
      <div className="ims-foto">
        {foto && !fallo
          ? <img src={foto} loading="lazy" onError={() => marcarFallo(true)} alt="" />
          : <FiImage size={34} />}
        {piso != null && (
          <span className="ims-marca">{tp('Piso {{piso}}', { piso })}</span>
        )}
        {promocion?.estado === 'Activa' && <span className="ims-destacado">{tp('Destacado')}</span>}
      </div>

      <div className="ims-cuerpo">
        <h2>
          <Link title={titulo} to={'/IMS/room/' + id}>{titulo}</Link>
        </h2>

        <p className="ims-precio">
          {simbolo(cuarto.moneda)} {cuarto.precio}
          {periodo && <small>{'/' + tp(periodo)}</small>}
        </p>

        <p className="ims-meta">
          <span>{tp(cuarto.tipo_cuarto || 'Cuarto')}</span>
          {piso != null && <span>{tp('Piso {{piso}}', { piso })}</span>}
        </p>

        <p>
          <span className={'ims-estado ' + (reserva ? 'ims-estado-reservado' : disponible ? 'ims-estado-si' : 'ims-estado-no')}>
            {reserva ? tp('Reservado') : disponible ? tp('Disponible') : tp('No disponible')}
          </span>
        </p>

        {typeof cuarto.publicado === 'boolean' && (
          <p className="ims-meta">
            {cuarto.publicado ? tp('Publicado en el catálogo') : tp('No publicado en el catálogo')}
          </p>
        )}

        {reserva && (
          <p className="ims-reserva">
            {tp('Reservado por {{reservado_por}}', { reservado_por: reserva.reservado_por })}
            <button type="button" className="ims-liberar" disabled={liberando} onClick={liberar}>{tp('Liberar')}</button>
          </p>
        )}

        {periodo === 'Mensual' && <ConfigurarTarifa cuartoId={id} />}

        <div className="ims-acciones">
          <Link to={'/IMS/room/editar-cuarto/' + id} title={tp('Editar')} aria-label={tp('Editar {{titulo}}', { titulo })} className="ims-icono">
            <FiEdit2 size={15} />
          </Link>
          <button title={tp('Eliminar')} aria-label={tp('Eliminar {{titulo}}', { titulo })} className="ims-icono ims-icono-riesgo" disabled={ocupado} onClick={() => mostrar(true)}>
            <FiTrash2 size={15} />
          </button>
          <span className="ims-nota">
            <span className="sr-only">{tp('Valoración')} </span>{nota > 0 ? nota : '—'}<FiStar fill="currentColor" />
          </span>
        </div>
      </div>
    </article>
    <ConfirmModal visible={confirmar} onClose={() => mostrar(false)} onConfirm={eliminar}
      title={tp('¿Eliminar este cuarto?')} message={titulo} confirmLabel={tp('Sí, eliminar')} />
  </>;
}
