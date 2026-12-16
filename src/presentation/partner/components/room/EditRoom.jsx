import { DatosFicha, Etiquetas, camposFicha, extrasCuarto } from '../DatosFicha';
import { SelectorEquipamiento } from '@/presentation/components/common/Equipamiento';
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchRoomById, updateRoom } from '@/infrastructure/services/room.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import Alert from '@/presentation/components/common/Alert';
import { TextInput, TextArea, Select, ServicePicker } from '@/presentation/components/common/form';
import { EditPanel, FotosEditor } from '../EditPanel';
import { FiTag, FiGrid, FiHome } from 'react-icons/fi';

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
    equipamiento: {},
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
          ...camposFicha(cuarto),
          etiquetas: new Map((data.fotos || []).map(f => [f.url_imagen, { ambiente: f.ambiente, descripcion: f.descripcion }])),
          cobros: Object.fromEntries((data.servicios || []).map(s => [s.servicio, s.modalidad_cobro])),
          nombre: cuarto.nombre || '',
          tipoCuarto: String(cuarto.tipo_cuarto_id || 1),
          precio: cuarto.precio || '',
          periodo: cuarto.periodo || 'Mensual',
          estado: cuarto.disponibilidad === 1 ? 'Disponible' : 'No disponible',
          descripcion: cuarto.descripcion || '',
          equipamiento: cuarto.equipamiento ?? {},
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
        ...extrasCuarto(datos, [...imagenes, ...nuevasImagenes], servicios, [...imagenes, ...nuevasUrls]),
        servicios,
        serviceDetails: detallesServicio,
        equipamiento: datos.equipamiento,
      };

      await updateRoom(id || cuartoProp.cuarto_id, actualizado);

      setAviso(true);
      setTimeout(() => {
        setAviso(false);
        navegar('/IMS/room');
      }, 1800);

      onSuccess?.({ ...cuartoProp, ...actualizado });
    } catch (err) {
      setError(err.message || 'Error al actualizar el cuarto');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <EditPanel datos={datos} fotos={[...imagenes, ...nuevasImagenes]}
      tipo={TIPOS.find(t => t.value === datos.tipoCuarto)?.label} servicios={servicios.length}
      estado={datos.estado} guardar={guardar} guardando={guardando || aviso}
      cancelar={() => onClose ? onClose() : navegar('/IMS/room')}>
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold"><FiHome />Datos del cuarto</h2>
      <div className="grid gap-x-4 sm:grid-cols-[3fr_2fr]">
        <TextInput
          label="Nombre" aria-label="Nombre"
          value={datos.nombre}
          onChange={(e) => cambiar('nombre', e.target.value)}
          required
        />
        <Select
          label="Tipo" aria-label="Tipo"
          opciones={TIPOS}
          placeholder=""
          value={datos.tipoCuarto}
          onChange={(e) => cambiar('tipoCuarto', e.target.value)}
        />
      </div>
      <TextArea
        label="Descripción" aria-label="Descripción"
        rows={4}
        placeholder="Escribe una descripción detallada del inmueble"
        value={datos.descripcion}
        onChange={(e) => cambiar('descripcion', e.target.value)}
      />
      <h2 className="mb-4 flex items-center gap-2 border-t border-gray-200 pt-5 text-base font-bold"><FiTag />Precio y disponibilidad</h2>
      <div className="grid gap-x-4 sm:grid-cols-3">
        <TextInput
          step="0.01"
          label={datos.moneda === 'USD' ? 'Precio (US$)' : 'Precio (S/)'} aria-label="Precio"
          type="number"
          value={datos.precio}
          onChange={(e) => cambiar('precio', e.target.value)}
          required
        />
        <Select
          label="Periodo" aria-label="Periodo"
          opciones={PERIODOS}
          placeholder=""
          value={datos.periodo}
          onChange={(e) => cambiar('periodo', e.target.value)}
        />
        <Select
          label="Estado" aria-label="Estado"
          opciones={ESTADOS}
          placeholder=""
          value={datos.estado}
          onChange={(e) => cambiar('estado', e.target.value)}
        />
      </div>
        <DatosFicha grupo="espacio" datos={datos} cambiar={cambiar} />
        <DatosFicha grupo="pago" datos={datos} cambiar={cambiar} />
      <h2 className="mb-4 flex items-center gap-2 border-t border-gray-200 pt-5 text-base font-bold"><FiGrid />Servicios</h2>
      <div className="[&>div]:gap-2 [&_button]:rounded-lg [&_button]:border-gray-300 [&_button]:px-2 [&_button]:py-3 [&_button]:font-medium [&_button]:transition-colors [&_button:hover]:border-secondary [&_button[aria-pressed=true]]:border-orange-400">
        <SelectorEquipamiento valores={datos.equipamiento} onChange={valor => cambiar('equipamiento', valor)} />
      <ServicePicker seleccionados={servicios} onAlternar={alternarServicio} />
      </div>
      <DatosFicha grupo="internet" datos={datos} cambiar={cambiar} servicios={servicios} />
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

      <FotosEditor imagenes={imagenes} nuevas={nuevasImagenes} agregar={setNuevasImagenes}
        quitar={i => {
          if (i < imagenes.length) setImagenes(prev => prev.filter((_, j) => j !== i));
          else setNuevasImagenes(prev => prev.filter((_, j) => j !== i - imagenes.length));
        }} />
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {aviso && <Alert message="Cuarto actualizado correctamente" onClose={() => setAviso(false)} type="success" />}
      <Etiquetas fotos={[...imagenes, ...nuevasImagenes]} datos={datos} cambiar={cambiar} />
    </EditPanel>
  );
};

export default EditRoom;
