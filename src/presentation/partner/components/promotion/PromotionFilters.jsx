import { FaEye } from 'react-icons/fa';

const ESTADOS = ['Activa', 'Inactiva', 'Finalizada'];

const SIN_OPCIONES = { propiedades: [], pisos: [], numeros: [] };

const Filtro = ({ etiqueta, nombre, valor, opciones, onCambio, ancho = '160px' }) => (
  <div>
    <label className="block text-sm text-gray-600 mb-1">{etiqueta}</label>
    <select
      name={nombre}
      value={valor}
      onChange={(e) => onCambio(nombre, e.target.value)}
      className="border border-gray-300 rounded px-3 py-1.5 text-sm"
      style={{ minWidth: ancho }}
    >
      <option value="">Seleccione</option>
      {opciones.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  </div>
);

// las opciones las da el servidor: salen de todos los cuartos del partner, no solo de la pagina
export const PromotionFilters = ({ opciones, filtros, onCambio, onFiltrar }) => {
  const listas = opciones || SIN_OPCIONES;

  return (
  <div className="flex flex-wrap gap-4 mb-6 items-end">
    <Filtro
      etiqueta="Propiedad:"
      nombre="propiedad"
      valor={filtros.propiedad}
      onCambio={onCambio}
      opciones={listas.propiedades.map((d) => ({ value: d, label: d }))}
    />
    <Filtro
      etiqueta="Piso:"
      nombre="piso"
      valor={filtros.piso}
      onCambio={onCambio}
      ancho="120px"
      opciones={listas.pisos.map((p) => ({ value: String(p), label: `${p}°` }))}
    />
    <Filtro
      etiqueta="Cuartos:"
      nombre="numero"
      valor={filtros.numero}
      onCambio={onCambio}
      ancho="120px"
      opciones={listas.numeros.map((n) => ({ value: String(n), label: String(n) }))}
    />
    <Filtro
      etiqueta="Promoción:"
      nombre="promocion"
      valor={filtros.promocion}
      onCambio={onCambio}
      ancho="140px"
      opciones={ESTADOS.map((e) => ({ value: e, label: e }))}
    />

    <div className="ml-auto">
      <button
        onClick={onFiltrar}
        className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 border px-4 py-1.5 rounded text-sm text-gray-700"
      >
        <FaEye />
        Filtrar
      </button>
    </div>
    </div>
  );
};

export default PromotionFilters;
