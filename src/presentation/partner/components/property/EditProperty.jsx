import { estadoPropiedad } from './estado';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { updateProperty, getPropertyById } from '@/infrastructure/services/property.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import Alert from '@/presentation/components/common/Alert';
import { TextInput, TextArea, Field } from '@/presentation/components/common/form';
import MapSelector from '../MapSelector';
import { EditPanel, FotosEditor } from '../EditPanel';
import { FiMapPin, FiLayers, FiInfo } from 'react-icons/fi';

const EditProperty = ({ property: propiedadProp, onClose, onSuccess }) => {
  const { id } = useParams();
  const navegar = useNavigate();

  const [propiedad, setPropiedad] = useState(propiedadProp || null);
  const [datos, setDatos] = useState({ direccion: '', referencia: '', pisos: 1, reglas: '' });
  const [coords, setCoords] = useState(null);
  const [imagenes, setImagenes] = useState([]);
  const [nuevasImagenes, setNuevasImagenes] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState(false);

  const cambiar = (campo, valor) => setDatos((prev) => ({ ...prev, [campo]: valor }));

  // solo se pide al servidor cuando la propiedad no llego por props
  useEffect(() => {
    if (propiedadProp || !id) return;
    getPropertyById(id)
      .then((data) => setPropiedad(data.propiedad))
      .catch(() => setError('Error cargando la propiedad'));
  }, [id, propiedadProp]);

  // el formulario se llena una sola vez, cuando llegan los datos
  useEffect(() => {
    if (!propiedad) return;
    setDatos({
      direccion: propiedad.direccion || propiedad.direccion_completa || '',
      referencia: propiedad.referencia || '',
      pisos: propiedad.n_pisos || 1,
      reglas: propiedad.reglas || '',
    });
    setImagenes([propiedad.foto, propiedad.foto_2, propiedad.foto_3].filter(Boolean));
    if (propiedad.latitud && propiedad.longitud) {
      setCoords({ lat: parseFloat(propiedad.latitud), lng: parseFloat(propiedad.longitud) });
    }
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
    setGuardando(true);
    setError('');

    try {
      const urls = await subirImagenes(nuevasImagenes);
      const todas = [...imagenes, ...urls];
      const actualizada = {
        direccion: datos.direccion,
        referencia: datos.referencia,
        n_pisos: parseInt(datos.pisos, 10),
        reglas: datos.reglas,
        latitud: coords?.lat || null,
        longitud: coords?.lng || null,
        foto: todas[0] || null,
        foto_2: todas[1] || null,
        foto_3: todas[2] || null,
      };

      await updateProperty(id || propiedad?.propiedad_id, actualizada);

      setAviso(true);
      setTimeout(() => {
        setAviso(false);
        navegar('/IMS/property');
      }, 1800);

      onSuccess?.({ ...propiedad, ...actualizada });
    } catch (err) {
      console.error(err);
      setError('Error al actualizar la propiedad');
    } finally {
      setGuardando(false);
    }
  };

  const estado = estadoPropiedad(propiedad?.estado_verificacion);
  if (!propiedad) return <p className="p-6">{error || 'Cargando propiedad…'}</p>;
  if (['Pendiente', 'En consulta'].includes(estado)) {
    return <div className="p-6">Edición bloqueada durante la revisión. <button className="underline" onClick={() => navegar('/IMS/property')}>Volver</button></div>;
  }
  return (
    <EditPanel datos={datos} fotos={[...imagenes, ...nuevasImagenes]}
      propiedad estado={estado} guardar={guardar} guardando={guardando || aviso}
      cancelar={() => onClose ? onClose() : navegar('/IMS/property')}>
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold"><FiMapPin />Dirección y referencia</h2>
      <TextInput
        label="Dirección" aria-label="Dirección"
        value={datos.direccion}
        onChange={(e) => cambiar('direccion', e.target.value)}
        required
      />
      <TextInput
        label="Referencia" aria-label="Referencia"
        value={datos.referencia}
        onChange={(e) => cambiar('referencia', e.target.value)}
      />

      <FotosEditor imagenes={imagenes} nuevas={nuevasImagenes} agregar={setNuevasImagenes} quitar={quitarImagen} limite={3} />
      <h2 className="mb-4 flex items-center gap-2 border-t border-gray-200 pt-5 text-base font-bold"><FiLayers />Detalles de la propiedad</h2>
      <TextInput
        label="N° de Pisos" aria-label="N° de Pisos"
        type="number"
        min="1"
        value={datos.pisos}
        onChange={(e) => cambiar('pisos', e.target.value)}
        required
      />
      <TextArea
        label="Reglas de la casa" aria-label="Reglas de la casa"
        rows={3}
        value={datos.reglas}
        onChange={(e) => cambiar('reglas', e.target.value)}
      />
      <p className="mb-5 flex gap-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-600"><FiInfo className="mt-1 shrink-0" />Si cambias la dirección, la ubicación o el número de pisos de una propiedad verificada, deberás solicitar otra verificación.</p>
      <div className="isolate overflow-hidden rounded-lg">
      <Field label={<span className="flex items-center gap-2"><FiMapPin />Ubicación en el mapa</span>}>
        <MapSelector selectedCoords={coords} onSelect={setCoords} />
        {coords && (
          <div className="text-sm mt-1 text-gray-700">
            Coordenadas: lat {coords.lat.toFixed(6)}, lng {coords.lng.toFixed(6)}
          </div>
        )}
      </Field>
      </div>

      {error && <div className="text-red-500">{error}</div>}
      {aviso && <Alert message="Se actualizó correctamente" onClose={() => setAviso(false)} type="success" />}
    </EditPanel>
  );
};

export default EditProperty;
