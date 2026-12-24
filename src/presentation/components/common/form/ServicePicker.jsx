import { SERVICIOS } from '@/shared/servicios';

// botones para marcar que servicios tiene el cuarto
export const ServicePicker = ({ seleccionados = [], onAlternar }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
    {SERVICIOS.map(({ id, label, Icono }) => (
      <button
        key={id}
        type="button"
        onClick={() => onAlternar(id)}
        aria-pressed={seleccionados.includes(id)}
        className={`border rounded-lg px-4 py-2 flex items-center justify-center gap-2 ${
          seleccionados.includes(id) ? 'bg-orange-200 border-orange-400' : 'bg-white'
        }`}
      >
        <Icono /> {label}
      </button>
    ))}
  </div>
);

export default ServicePicker;
