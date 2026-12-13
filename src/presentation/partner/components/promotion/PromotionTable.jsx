import { FaClock, FaEye, FaPlus, FaMinus, FaRedo } from 'react-icons/fa';
import LOGOROOM from '@/presentation/assets/img/room.png';
import { formatearFecha, diasRestantes } from '@/shared/fechas';

const COLUMNAS = [
  'Imagen', 'Nº', 'Piso', 'Estado', 'Promoción', 'Plan',
  'F. Inicial de Prom.', 'F. Final de Prom.', 'Días Restantes', 'Opciones',
];

const COLOR_ESTADO = {
  Activa: 'text-green-500',
  Inactiva: 'text-red-500',
  Finalizada: 'text-gray-400',
};

const Disponibilidad = ({ disponible }) => (
  <span
    className={`text-sm font-medium px-2 py-1 rounded-full ${
      disponible ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
    }`}
  >
    {disponible ? 'Disponible' : 'Ocupado'}
  </span>
);

const EstadoPromocion = ({ promocion }) => {
  const estado = promocion?.estado || 'Inactiva';
  return (
    <span className={`flex items-center gap-2 ${COLOR_ESTADO[estado]}`}>
      <span className="w-2 h-2 rounded-full bg-current" />
      {estado}
    </span>
  );
};

const Boton = ({ titulo, onClick, children }) => (
  <button type="button" title={titulo} aria-label={titulo} onClick={onClick}>
    {children}
  </button>
);

// que botones se ven depende del estado de la promocion
const Opciones = ({ cuarto, onActivar, onCancelar, onHistorial }) => {
  const estado = cuarto.promocion?.estado;
  const historial = (
    <Boton titulo="Ver historial" onClick={() => onHistorial(cuarto)}>
      <FaEye />
    </Boton>
  );

  return (
    <div className="flex items-center gap-3 text-gray-600 text-base">
      {!cuarto.promocion && (
        <Boton titulo="Activar" onClick={() => onActivar(cuarto)}>
          <FaPlus />
        </Boton>
      )}
      {estado === 'Activa' && (
        <Boton titulo="Desactivar" onClick={() => onCancelar(cuarto)}>
          <FaMinus />
        </Boton>
      )}
      {estado === 'Finalizada' && (
        <Boton titulo="Renovar" onClick={() => onActivar(cuarto)}>
          <FaRedo />
        </Boton>
      )}
      {historial}
    </div>
  );
};

export const PromotionTable = ({ cuartos, onActivar, onCancelar, onHistorial }) => (
  <div className="relative overflow-x-auto">
    <table className="w-full text-sm text-left border border-gray-200 rounded-md">
      <thead className="bg-gray-100 text-gray-600">
        <tr>
          {COLUMNAS.map((columna) => (
            <th key={columna} className="px-4 py-2 whitespace-nowrap">
              {columna}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="bg-white">
        {cuartos.length === 0 ? (
          <tr>
            <td colSpan={COLUMNAS.length} className="text-center py-6 text-gray-500 italic">
              No se encontraron cuartos con los filtros seleccionados.
            </td>
          </tr>
        ) : (
          cuartos.map((cuarto) => (
            <tr key={cuarto.cuarto_id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-2">
                <img
                  src={cuarto.fotos?.[0] || LOGOROOM}
                  alt={`Cuarto ${cuarto.n_cuarto}`}
                  className="w-16 h-16 object-cover rounded"
                />
              </td>
              <td className="px-4 py-2">{cuarto.n_cuarto}</td>
              <td className="px-4 py-2">{cuarto.n_piso}°</td>
              <td className="px-4 py-2">
                <Disponibilidad disponible={cuarto.disponibilidad} />
              </td>
              <td className="px-4 py-2">
                <EstadoPromocion promocion={cuarto.promocion} />
              </td>
              <td className="px-4 py-2">{cuarto.promocion?.nombre_plan || '-'}</td>
              <td className="px-4 py-2">{formatearFecha(cuarto.promocion?.fecha_inicio)}</td>
              <td className="px-4 py-2">{formatearFecha(cuarto.promocion?.fecha_fin)}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                <div className="flex items-center gap-1 text-yellow-600">
                  <FaClock />
                  <span>{diasRestantes(cuarto.promocion?.fecha_fin)}</span>
                </div>
              </td>
              <td className="px-4 py-2 whitespace-nowrap">
                <Opciones
                  cuarto={cuarto}
                  onActivar={onActivar}
                  onCancelar={onCancelar}
                  onHistorial={onHistorial}
                />
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default PromotionTable;
