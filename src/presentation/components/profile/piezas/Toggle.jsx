// interruptor de si o no, con su etiqueta a la izquierda
export const Toggle = ({ etiqueta, descripcion, activo, onChange, deshabilitado = false }) => (
  <label className="flex cursor-pointer items-start justify-between gap-4 border-b border-gray-200 py-4 last:border-0">
    <span className="min-w-0">
      <span className="block font-medium text-secondary">{etiqueta}</span>
      {descripcion && <span className="mt-0.5 block text-sm text-gray-500">{descripcion}</span>}
    </span>

    <span className="relative shrink-0 pt-1">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={activo}
        disabled={deshabilitado}
        onChange={(evento) => onChange(evento.target.checked)}
      />
      <span className="block h-6 w-11 rounded-full bg-gray-300 transition-colors peer-checked:bg-primary peer-disabled:opacity-50" />
      <span className="absolute left-1 top-2 h-4 w-4 rounded-full bg-white transition-transform peer-checked:translate-x-5" />
    </span>
  </label>
);

export default Toggle;
