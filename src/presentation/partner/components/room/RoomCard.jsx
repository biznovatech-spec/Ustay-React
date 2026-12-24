import { simbolo } from '@/shared/moneda';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiImage, FiTrash2 } from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import { deleteRoom } from '@/infrastructure/services/room.service';
import { liberarReserva } from '@/infrastructure/services/chat.service';
import { fotoPublica } from '@/shared/fotos';
import ConfirmModal from '../ConfirmModal';
import { ConfigurarTarifa } from '@/presentation/components/pagos/ConfigurarTarifa';
import '../../ims.css';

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
  const titulo = nombre || 'Cuarto ' + cuarto.n_cuarto;
  const periodo = cuarto.periodo || cuarto.propiedad?.periodo;

  // liberar devuelve el cuarto al catalogo cuando la reserva se cae
  async function liberar() {
    bloquearLiberar(true);
    try {
      await liberarReserva(reserva.reserva_id);
      avisar({ tipo: 'success', mensaje: 'El cuarto vuelve a estar disponible' });
      onDeleted();
    } catch (error) {
      avisar({ tipo: 'error', mensaje: error.message || 'No se pudo liberar el cuarto.' });
      bloquearLiberar(false);
    }
  }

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
    <article className="ims-card">
      <div className="ims-foto">
        {foto && !fallo
          ? <img src={foto} loading="lazy" onError={() => marcarFallo(true)} alt="" />
          : <FiImage size={34} />}
        {piso != null && (
          <span className="ims-marca">Piso {piso}</span>
        )}
        {promocion?.estado === 'Activa' && <span className="ims-destacado">Destacado</span>}
      </div>

      <div className="ims-cuerpo">
        <h2>
          <Link title={titulo} to={'/IMS/room/' + id}>{titulo}</Link>
        </h2>

        <p className="ims-precio">
          {simbolo(cuarto.moneda)} {cuarto.precio}
          {periodo && <small>{'/' + periodo}</small>}
        </p>

        <p className="ims-meta">
          <span>{cuarto.tipo_cuarto || 'Cuarto'}</span>
          {piso != null && <span>Piso {piso}</span>}
        </p>

        <p>
          <span className={'ims-estado ' + (reserva ? 'ims-estado-reservado' : disponible ? 'ims-estado-si' : 'ims-estado-no')}>
            {reserva ? 'Reservado' : disponible ? 'Disponible' : 'No disponible'}
          </span>
        </p>

        {typeof cuarto.publicado === 'boolean' && (
          <p className="ims-meta">
            {cuarto.publicado ? 'Publicado en el catálogo' : 'No publicado en el catálogo'}
          </p>
        )}

        {reserva && (
          <p className="ims-reserva">
            Reservado por {reserva.reservado_por}
            <button type="button" className="ims-liberar" disabled={liberando} onClick={liberar}>Liberar</button>
          </p>
        )}

        {periodo === 'Mensual' && <ConfigurarTarifa cuartoId={id} />}

        <div className="ims-acciones">
          <Link to={'/IMS/room/editar-cuarto/' + id} title="Editar" aria-label={'Editar ' + titulo} className="ims-icono">
            <FiEdit2 size={15} />
          </Link>
          <button title="Eliminar" aria-label={'Eliminar ' + titulo} className="ims-icono ims-icono-riesgo" disabled={ocupado} onClick={() => mostrar(true)}>
            <FiTrash2 size={15} />
          </button>
          <span className="ims-nota">
            <span className="sr-only">Valoración </span>{nota > 0 ? nota : '—'}<FaStar />
          </span>
        </div>
      </div>
    </article>
    <ConfirmModal visible={confirmar} onClose={() => mostrar(false)} onConfirm={eliminar}
      title="¿Eliminar este cuarto?" message={titulo} confirmLabel="Sí, eliminar" />
  </>;
}
