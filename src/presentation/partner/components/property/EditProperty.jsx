import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import { DatosFicha, camposFicha } from '../DatosFicha';
import Alert from '@/presentation/components/common/Alert';
import { estadoPropiedad } from './estado';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { updateProperty, getPropertyById } from '@/infrastructure/services/property.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import { TextInput, TextArea, Field } from '@/presentation/components/common/form';
import MapSelector from '../MapSelector';
import Cercanas from '@/presentation/components/geo/Cercanas';
import { EditPanel, FotosEditor } from '../EditPanel';
import { FiMapPin, FiLayers, FiInfo } from 'react-icons/fi';
import { tp } from '@/i18n/panel';

const EditProperty = ({ property: propiedadProp, onClose, onSuccess }) => {
  const { id } = useParams();
  const navegar = useNavigate();

  const [propiedad, setPropiedad] = useState(propiedadProp || null);
  const [datos, setDatos] = useState({ nombre: '', direccion: '', referencia: '', pisos: 1, reglas: '' });
  const [coords, setCoords] = useState(null);
  const [imagenes, setImagenes] = useState([]);
  const [nuevasImagenes, setNuevasImagenes] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState(false);

  const cambiar = (campo, valor) => {
    setAviso(false);
    setDatos((prev) => ({ ...prev, [campo]: valor }));
  };

  // solo se pide al servidor cuando la propiedad no llego por props
  useEffect(() => {
    if (propiedadProp || !id) return;
    getPropertyById(id)
      .then((data) => setPropiedad(data.propiedad))
      .catch(() => setError(tp('Error cargando la propiedad')));
  }, [id, propiedadProp]);

  // el formulario se llena una sola vez, cuando llegan los datos
  useEffect(() => {
    if (!propiedad) return;
    setDatos({
      nombre: propiedad.nombre || '',
      direccion: propiedad.direccion ?? propiedad.direccion_completa ?? '',
      referencia: propiedad.referencia || '',
      pisos: propiedad.n_pisos || 1,
      reglas: propiedad.reglas || '',
      ...camposFicha(propiedad, true),
    });
    setImagenes([propiedad.foto, propiedad.foto_2, propiedad.foto_3].filter(Boolean));
    setCoords(propiedad.latitud != null && propiedad.longitud != null
      ? { lat: Number(propiedad.latitud), lng: Number(propiedad.longitud) } : null);
  }, [propiedad]);

  const quitarImagen = (indice) => {
    if (indice < imagenes.length) {
      return setImagenes(imagenes.filter((_, i) => i !== indice));
    }
    const nuevoIndice = indice - imagenes.length;
    setNuevasImagenes(nuevasImagenes.filter((_, i) => i !== nuevoIndice));
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (guardando) return;
    setAviso(false);
    setError('');
    if (!datos.direccion.trim()) {
      setError(tp('Escribe la dirección de la propiedad.'));
      return;
    }
    if (!Number.isInteger(Number(datos.pisos)) || Number(datos.pisos) < 1) {
      setError(tp('Ingresa un número entero de pisos mayor que cero.'));
      return;
    }
    setGuardando(true);

    try {
      const urls = await subirImagenes(nuevasImagenes);
      const todas = [...imagenes, ...urls];
      const actualizada = {
        nombre: datos.nombre.trim(),
        direccion: datos.direccion,
        referencia: datos.referencia,
        n_pisos: parseInt(datos.pisos, 10),
        reglas: datos.reglas,
        ...camposFicha(datos, true),
        latitud: coords?.lat ?? null,
        longitud: coords?.lng ?? null,
        foto: todas[0] || null,
        foto_2: todas[1] || null,
        foto_3: todas[2] || null,
      };

      const propiedadId = id || propiedad.propiedad_id;
      await updateProperty(propiedadId, actualizada);
      const { propiedad: guardada } = await getPropertyById(propiedadId);
      if (!guardada) throw new Error(tp('No se pudo volver a cargar la propiedad después de guardar.'));
      const etiquetas = { nombre: 'nombre', direccion: 'dirección', referencia: 'referencia', n_pisos: 'número de pisos', reglas: 'reglas' };
      const normalizar = valor => String(valor ?? '').trim();
      const sinConfirmar = Object.entries(etiquetas)
        .filter(([campo]) => normalizar(guardada[campo]) !== normalizar(actualizada[campo]))
        .map(([, etiqueta]) => tp(etiqueta));
      if (sinConfirmar.length) {
        throw new Error(tp('La API no confirmó todos los cambios. Revisa estos campos: {{campos}}.', { campos: sinConfirmar.join(', ') }));
      }

      setPropiedad(guardada);
      setNuevasImagenes([]);
      setAviso(true);
      onSuccess?.(guardada);
    } catch (err) {
      setError(err.message || tp('Error al actualizar la propiedad'));
    } finally {
      setGuardando(false);
    }
  };

  const estado = estadoPropiedad(propiedad?.estado_verificacion);
  if (!propiedad) return error ? <p role="alert" className="p-6">{error}</p> : <SkeletonFilas label={tp('Cargando propiedad')} filas={5} className="p-6" />;
  if (['Pendiente', 'En consulta'].includes(estado)) {
    return <div className="p-6">{tp('Edición bloqueada durante la revisión.')} <button className="underline" onClick={() => navegar('/IMS/property')}>{tp('Volver')}</button></div>;
  }
  return (
    <EditPanel datos={datos} fotos={[...imagenes, ...nuevasImagenes]}
      propiedad estado={estado} guardar={guardar} guardando={guardando}
      feedback={error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
      cancelar={() => onClose ? onClose() : navegar('/IMS/property')}>
      {aviso && <Alert onClose={() => setAviso(false)} message={<>
        <span className="block font-semibold">{tp('Cambios guardados.')}</span>
        <button type="button" className="mt-1 underline" onClick={() => navegar('/IMS/property/' + propiedad.propiedad_id)}>
          {tp('Ver propiedad')}
        </button>
      </>} />}
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold"><FiMapPin />{tp('Dirección y referencia')}</h2>
      <TextInput label={tp('Nombre de la propiedad')} maxLength={120} value={datos.nombre}
        onChange={(e) => cambiar('nombre', e.target.value)} />
      <TextInput
        label={tp('Dirección')} aria-label={tp('Dirección')}
        value={datos.direccion}
        onChange={(e) => cambiar('direccion', e.target.value)}
        required
      />
      <TextInput
        label={tp('Referencia')} aria-label={tp('Referencia')}
        value={datos.referencia}
        onChange={(e) => cambiar('referencia', e.target.value)}
      />

      <FotosEditor imagenes={imagenes} nuevas={nuevasImagenes} agregar={setNuevasImagenes} quitar={quitarImagen} limite={3} />
      <h2 className="mb-4 flex items-center gap-2 border-t border-gray-200 pt-5 text-base font-bold"><FiLayers />{tp('Detalles de la propiedad')}</h2>
      <TextInput
        label={tp('N° de Pisos')} aria-label={tp('N° de Pisos')}
        type="number"
        min="1"
        value={datos.pisos}
        onChange={(e) => cambiar('pisos', e.target.value)}
        required
      />
      <DatosFicha grupo="casa" datos={datos} cambiar={cambiar} />
      <TextArea
        label={tp('Reglas de la casa')} aria-label={tp('Reglas de la casa')}
        rows={3}
        value={datos.reglas}
        onChange={(e) => cambiar('reglas', e.target.value)}
      />
      <p className="mb-5 flex gap-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-600"><FiInfo className="mt-1 shrink-0" />{tp('Si cambias el nombre, la dirección, la ubicación o el número de pisos de una propiedad verificada, deberás solicitar otra verificación.')}</p>
      <div className="isolate overflow-hidden rounded-lg">
      <Field label={<span className="flex items-center gap-2"><FiMapPin />{tp('Ubicación en el mapa')}</span>}>
        <MapSelector selectedCoords={coords} onSelect={setCoords} />
        <Cercanas coords={coords} />
        {coords && (
          <div className="text-sm mt-1 text-gray-700">
            {tp('Coordenadas: lat {{lat}}, lng {{lng}}', { lat: coords.lat.toFixed(6), lng: coords.lng.toFixed(6) })}
          </div>
        )}
      </Field>
      </div>

    </EditPanel>
  );
};

export default EditProperty;
