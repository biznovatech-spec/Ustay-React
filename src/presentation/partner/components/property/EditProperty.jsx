import { estadoPropiedad } from './estado';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { updateProperty, getPropertyById } from '@/infrastructure/services/property.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import Alert from '@/presentation/components/common/Alert';
import { TextInput, TextArea, Field } from '@/presentation/components/common/form';
import MapSelector from '../MapSelector';
import { FaRegEye, FaTimes } from 'react-icons/fa';

const nombreArchivo = (imagen) =>
  typeof imagen === 'string' ? imagen.split('/').pop() : imagen.name;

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
    <div className="max-w-6xl mx-auto bg-white p-6 rounded flex flex-col gap-8 lg:flex-row">
      <div className="w-full lg:w-2/3">
        <h1 className="text-2xl font-bold mb-4 text-center">Editar Propiedad</h1>
        <form id="edit-property-form" onSubmit={guardar}>
          <TextInput
            label="Dirección"
            value={datos.direccion}
            onChange={(e) => cambiar('direccion', e.target.value)}
            required
          />
          <TextInput
            label="Referencia"
            value={datos.referencia}
            onChange={(e) => cambiar('referencia', e.target.value)}
          />

          <Field label="Imágenes">
            <div className="space-y-2 mb-2">
              {[...imagenes, ...nuevasImagenes].map((imagen, i) => (
                <div key={`${nombreArchivo(imagen)}-${i}`} className="flex items-center border rounded px-3 py-2 bg-gray-50">
                  <span className="flex-1 truncate">{nombreArchivo(imagen)}</span>
                  <button
                    type="button"
                    className="mx-2 text-gray-500 hover:text-gray-700"
                    aria-label="Ver imagen"
                    onClick={() =>
                      window.open(typeof imagen === 'string' ? imagen : URL.createObjectURL(imagen), '_blank')
                    }
                  >
                    <FaRegEye />
                  </button>
                  <button
                    type="button"
                    className="text-gray-500 hover:text-red-600"
                    aria-label="Quitar imagen"
                    onClick={() => quitarImagen(i)}
                  >
                    <FaTimes />
                  </button>
                </div>
              ))}
            </div>
            <label className="inline-block cursor-pointer bg-secondary text-white px-4 py-2 rounded">
              Subir
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => setNuevasImagenes((prev) => [...prev, ...Array.from(e.target.files)])}
              />
            </label>
          </Field>

          <TextInput
            label="N° de Pisos"
            type="number"
            min="1"
            value={datos.pisos}
            onChange={(e) => cambiar('pisos', e.target.value)}
            required
          />
          <TextArea
            label="Reglas de la casa"
            rows={3}
            value={datos.reglas}
            onChange={(e) => cambiar('reglas', e.target.value)}
          />
          <TextInput
            label="Estado de verificación"
            className="bg-gray-100"
            value={estado}
            readOnly
          />

          <p className="text-sm text-gray-600">Si cambias la dirección, la ubicación o el número de pisos de una propiedad verificada, deberás solicitar otra verificación.</p>
          <Field label="Ubicación en el mapa">
            <MapSelector selectedCoords={coords} onSelect={setCoords} />
            {coords && (
              <div className="text-sm mt-1 text-gray-700">
                Coordenadas: lat {coords.lat.toFixed(6)}, lng {coords.lng.toFixed(6)}
              </div>
            )}
          </Field>

          {error && <div className="text-red-500">{error}</div>}
        </form>
      </div>

      <div className="w-full lg:w-1/3 bg-gray-50 rounded p-4 h-fit">
        <div className="mb-4">
          <span className="font-semibold">Estado:</span>{' '}
          <span className={estado === 'Verificado' ? 'text-emerald-700' : 'text-red-600'}>{estado}</span>
        </div>
        <button
          type="button"
          className="w-full border border-gray-400 py-2 rounded mb-2"
          onClick={() => (onClose ? onClose() : navegar('/IMS/property'))}
        >
          Cancelar
        </button>
        <button
          type="submit"
          form="edit-property-form"
          className="w-full bg-secondary text-white py-2 rounded disabled:opacity-50"
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : 'Actualizar'}
        </button>
      </div>

      {aviso && (
        <Alert message="Se actualizó correctamente" onClose={() => setAviso(false)} type="success" />
      )}
    </div>
  );
};

export default EditProperty;
