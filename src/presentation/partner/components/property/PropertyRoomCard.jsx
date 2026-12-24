import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconoCasa } from '@/presentation/assets/icons/marca';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { deleteProperty, solicitarVerificacion } from '@/infrastructure/services/property.service';
import { fotoPublica } from '@/shared/fotos';
import ConfirmModal from '../ConfirmModal';
import { estadoPropiedad } from './estado';
import '../../ims.css';

// cada estado tiene su punto de color, no solo el texto
const colores = {
  Verificado: 'ims-estado-si',
  Pendiente: 'ims-estado-espera',
  Rechazado: 'ims-estado-no',
  'No verificado': 'ims-estado-no',
};

export default function PropertyRoomCard({ propiedad, numero, onCambio }) {
  const { propiedad_id: id, foto, n_pisos, direccion_completa, direccion, motivo_rechazo } = propiedad;
  const estado = estadoPropiedad(propiedad.estado_verificacion);
  const imagen = fotoPublica(foto, id);
  const solicitar = ['No verificado', 'Rechazado'].includes(estado);
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [sinFoto, setSinFoto] = useState(false);
  const calle = direccion || direccion_completa;
  const titulo = propiedad.nombre || calle || 'Propiedad ' + numero;
  const icono = 'ims-icono';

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
    <article className="ims-card">
      <Link to={'/IMS/property/' + id} className="group block" aria-label={'Ver detalle de ' + titulo}>
        <div className="ims-foto">
          {foto && !sinFoto ? (
            <img src={imagen} alt="" loading="lazy" onError={() => setSinFoto(true)}
              className="transition-transform group-hover:scale-105" />
          ) : <IconoCasa size={44} />}
          <span className="ims-marca">{numero}</span>
        </div>
      </Link>
      <div className="ims-cuerpo">
        <h2><Link to={'/IMS/property/' + id}>{titulo}</Link></h2>
        <p className="ims-direccion">{propiedad.nombre ? calle || 'Sin dirección' : propiedad.referencia || propiedad.zona}</p>
        <p className="ims-meta">
          <span>{(n_pisos ?? '—') + (Number(n_pisos) === 1 ? ' piso' : ' pisos')}</span>
          <span>{'Cuartos: ' + (propiedad.total_cuartos ?? '—')}</span>
        </p>
        <p><span className={'ims-estado ' + colores[estado]}>{estado}</span></p>
        {estado === 'Rechazado' && motivo_rechazo && <p className="ims-aviso">{motivo_rechazo}</p>}
        {error && <p role="alert" className="ims-aviso">{error}</p>}
        <div className="ims-acciones">
          {(solicitar || estado === 'Verificado') && <Link aria-label="Editar" title="Editar" className={icono} to={'/IMS/property/editar-propiedad/' + id}><FiEdit2 /></Link>}
          {solicitar && <>
            <button aria-label="Eliminar" title="Eliminar" className={icono + ' hover:text-red-700'} disabled={ocupado} onClick={() => setConfirmar(1)}><FiTrash2 /></button>
            <button disabled={ocupado} onClick={() => ejecutar(false)} data-variant="outline" className="ui-button ml-auto">
              {ocupado ? 'Procesando…' : estado === 'Rechazado' ? 'Reenviar' : 'Verificar'}
            </button>
          </>}
          {estado === 'Pendiente' && <span className="ims-estado ims-estado-espera ml-auto">En revisión</span>}
        </div>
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
