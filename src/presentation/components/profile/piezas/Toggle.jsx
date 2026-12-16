// interruptor de si o no, con su etiqueta a la izquierda
export const Toggle = ({ etiqueta, descripcion, activo, onChange, deshabilitado = false }) => (
  <label className="profile-toggle">
    <span className="min-w-0">
      <span className="profile-value">{etiqueta}</span>
      {descripcion && <small>{descripcion}</small>}
    </span>

    <span className="profile-switch">
      <input
        type="checkbox"
        className="sr-only"
        checked={activo}
        disabled={deshabilitado}
        onChange={(evento) => onChange(evento.target.checked)}
      />
      <span />
      <span />
    </span>
  </label>
);

export default Toggle;
