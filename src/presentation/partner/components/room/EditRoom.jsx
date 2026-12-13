import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchRoomById, updateRoom } from '@/infrastructure/services/room.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import Alert from '@/presentation/components/common/Alert';
import { TextInput, TextArea, Select, ServicePicker } from '@/presentation/components/common/form';
import { FaTimes } from 'react-icons/fa';

const TIPOS = [
  { value: '1', label: 'Simple' },
  { value: '2', label: 'Compartido' },
  { value: '3', label: 'Suite' },
  { value: '4', label: 'Minidepartamento' },
];
const PERIODOS = ['Mensual', 'Semestral', 'Anual'].map((p) => ({ value: p, label: p }));
const ESTADOS = ['Disponible', 'No disponible'].map((e) => ({ value: e, label: e }));
const PERIODO_ID = { Mensual: 1, Semestral: 2, Anual: 3 };

const EditRoom = ({ room: cuartoProp = {}, onClose, onSuccess }) => {
  const { id } = useParams();
  const navegar = useNavigate();

  const [datos, setDatos] = useState({
    nombre: '',
    tipoCuarto: '1',
    precio: '',
    periodo: 'Mensual',
    estado: 'Disponible',
    descripcion: '',
  });
  const [imagenes, setImagenes] = useState([]);
  const [nuevasImagenes, setNuevasImagenes] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [detallesServicio, setDetallesServicio] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState(false);

  const cambiar = (campo, valor) => setDatos((prev) => ({ ...prev, [campo]: valor }));

  useEffect(() => {
    if (!id) return;

    fetchRoomById(id)
      .then((data) => {
        const cuarto = data.cuarto || {};
        setDatos({
          nombre: cuarto.nombre || '',
          tipoCuarto: String(cuarto.tipo_cuarto_id || 1),
          precio: cuarto.precio || '',
          periodo: cuarto.periodo || 'Mensual',
          estado: cuarto.disponibilidad === 1 ? 'Disponible' : 'No disponible',
          descripcion: cuarto.descripcion || '',
        });
        setImagenes(data.fotos?.map((f) => f.url_imagen) || []);
        setServicios(data.servicios?.map((s) => s.servicio) || []);
        setDetallesServicio(
          Object.fromEntries((data.servicios || []).map((s) => [s.servicio, s.descripcion || '']))
        );
      })
      .catch(() => setError('Error cargando datos del cuarto'));
  }, [id]);

  const alternarServicio = (servicio) =>
    setServicios((prev) =>
      prev.includes(servicio) ? prev.filter((s) => s !== servicio) : [...prev, servicio]
    );

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setError('');

    try {
      const nuevasUrls = await subirImagenes(nuevasImagenes);
      const actualizado = {
        nombre: datos.nombre,
        tipo_cuarto_id: parseInt(datos.tipoCuarto, 10),
        precio: datos.precio,
        descripcion: datos.descripcion,
        periodo_id: PERIODO_ID[datos.periodo],
        disponibilidad: datos.estado === 'Disponible' ? 1 : 0,
        fotos: [...imagenes, ...nuevasUrls],
        servicios,
        serviceDetails: detallesServicio,
      };

      await updateRoom(id || cuartoProp.cuarto_id, actualizado);

      setAviso(true);
      setTimeout(() => {
        setAviso(false);
        navegar('/IMS/room');
      }, 1800);

      onSuccess?.({ ...cuartoProp, ...actualizado });
    } catch (err) {
      console.error(err);
      setError('Error al actualizar el cuarto');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-white p-6 rounded flex gap-8">
      <div className="w-2/3">
        <h1 className="text-2xl font-bold mb-4 text-center">Editar Inmueble</h1>
        <form id="edit-room-form" onSubmit={guardar}>
          <TextInput
            label="Nombre"
            value={datos.nombre}
            onChange={(e) => cambiar('nombre', e.target.value)}
            required
          />
          <Select
            label="Tipo"
            opciones={TIPOS}
            placeholder=""
            value={datos.tipoCuarto}
            onChange={(e) => cambiar('tipoCuarto', e.target.value)}
          />
          <TextArea
            label="Descripción"
            rows={4}
            placeholder="Escribe una descripción detallada del inmueble"
            value={datos.descripcion}
            onChange={(e) => cambiar('descripcion', e.target.value)}
          />
          <TextInput
            label="Precio"
            type="number"
            value={datos.precio}
            onChange={(e) => cambiar('precio', e.target.value)}
            required
          />
          <Select
            label="Periodo"
            opciones={PERIODOS}
            placeholder=""
            value={datos.periodo}
            onChange={(e) => cambiar('periodo', e.target.value)}
          />
          <Select
            label="Estado"
            opciones={ESTADOS}
            placeholder=""
            value={datos.estado}
            onChange={(e) => cambiar('estado', e.target.value)}
          />

          <label className="block mb-1 font-medium">Servicios</label>
          <ServicePicker seleccionados={servicios} onAlternar={alternarServicio} />
          {servicios.map((servicio) => (
            <TextInput
              key={servicio}
              label={`${servicio.charAt(0).toUpperCase()}${servicio.slice(1)}:`}
              placeholder={`Descripción de ${servicio}`}
              value={detallesServicio[servicio] || ''}
              onChange={(e) =>
                setDetallesServicio((prev) => ({ ...prev, [servicio]: e.target.value }))
              }
            />
          ))}

          <label className="block mb-1 font-medium">Agregar nuevas fotos</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => setNuevasImagenes((prev) => [...prev, ...Array.from(e.target.files)])}
            className="mb-4"
          />

          {imagenes.length > 0 && (
            <div className="mb-4">
              <p className="font-medium mb-2">Imágenes actuales</p>
              <div className="flex gap-2 flex-wrap">
                {imagenes.map((url, i) => (
                  <div key={url} className="relative">
                    <img src={url} alt="" className="w-24 h-24 object-cover rounded" />
                    <button
                      type="button"
                      onClick={() => setImagenes(imagenes.filter((_, idx) => idx !== i))}
                      className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center"
                      aria-label="Quitar imagen"
                    >
                      <FaTimes size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="w-1/3 bg-gray-50 rounded p-4 h-fit">
        <div className="mb-4">
          <span className="font-semibold">Estado:</span>{' '}
          <span className={datos.estado === 'Disponible' ? 'text-green-600' : 'text-red-600'}>
            {datos.estado}
          </span>
        </div>
        <button
          type="button"
          className="w-full border border-gray-400 py-2 rounded mb-2"
          onClick={() => (onClose ? onClose() : navegar('/IMS/room'))}
        >
          Cancelar
        </button>
        <button
          type="submit"
          form="edit-room-form"
          className="w-full bg-secondary text-white py-2 rounded disabled:opacity-50"
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : 'Actualizar'}
        </button>

        {error && <Alert type="error" message={error} />}
        {aviso && (
          <Alert message="Cuarto actualizado correctamente" onClose={() => setAviso(false)} type="success" />
        )}
      </div>
    </div>
  );
};

export default EditRoom;
