import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconoCasa } from '@/presentation/assets/icons/marca';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { deleteProperty, solicitarVerificacion } from '@/infrastructure/services/property.service';
import { fotoPublica } from '@/shared/fotos';
import ConfirmModal from '../ConfirmModal';
import { estadoPropiedad } from './estado';
import '../../ims.css';
import { cuantos, tp } from '@/i18n/panel';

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
  const titulo = propiedad.nombre || calle || tp('Propiedad {{numero}}', { numero });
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
        setError(e.message || tp('No se pudo completar la operación'));
      }
    } finally {
      setOcupado(false);
    }
  }

  return (
    <article className="ims-card">
      <Link to={'/IMS/property/' + id} className="group block" aria-label={tp('Ver detalle de {{titulo}}', { titulo })}>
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
        <p className="ims-direccion">{propiedad.nombre ? calle || tp('Sin dirección') : propiedad.referencia || propiedad.zona}</p>
        <p className="ims-meta">
          <span>{cuantos(n_pisos ?? '—', '{{n}} piso', '{{n}} pisos')}</span>
          <span>{tp('Cuartos: {{n}}', { n: propiedad.total_cuartos ?? '—' })}</span>
        </p>
        <p><span className={'ims-estado ' + colores[estado]}>{tp(estado)}</span></p>
        {estado === 'Rechazado' && motivo_rechazo && <p className="ims-aviso">{motivo_rechazo}</p>}
        {error && <p role="alert" className="ims-aviso">{error}</p>}
        <div className="ims-acciones">
          {(solicitar || estado === 'Verificado') && <Link aria-label={tp('Editar')} title={tp('Editar')} className={icono} to={'/IMS/property/editar-propiedad/' + id}><FiEdit2 /></Link>}
          {solicitar && <>
            <button aria-label={tp('Eliminar')} title={tp('Eliminar')} className={icono + ' hover:text-red-700'} disabled={ocupado} onClick={() => setConfirmar(1)}><FiTrash2 /></button>
            <button disabled={ocupado} onClick={() => ejecutar(false)} data-variant="outline" className="ui-button ml-auto">
              {ocupado ? tp('Procesando…') : estado === 'Rechazado' ? tp('Reenviar') : tp('Verificar')}
            </button>
          </>}
          {estado === 'Pendiente' && <span className="ims-estado ims-estado-espera ml-auto">{tp('En revisión')}</span>}
        </div>
      </div>
      <ConfirmModal visible={confirmar} title={confirmar === 2 ? tp('Confirmar eliminación de cuartos') : tp('Eliminar {{titulo}}', { titulo })}
        message={confirmar === 2
          ? tp('Esta propiedad tiene cuartos. ¿Estás seguro de que quieres eliminar la propiedad y todos sus cuartos? Esta acción es irreversible.')
          : tp('¿Quieres eliminar esta propiedad? Esta acción es irreversible.')}
        confirmLabel={confirmar === 2 ? tp('Eliminar propiedad y cuartos') : tp('Eliminar')} onClose={() => setConfirmar(false)}
        onConfirm={() => confirmar === 1 && Number(propiedad.total_cuartos) > 0 ? setConfirmar(2) : ejecutar(true)} />
    </article>
  );
}
