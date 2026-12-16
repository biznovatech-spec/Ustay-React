// cada bloque de ajustes: una linea arriba lo separa del anterior, sin marco
export const SettingCard = ({ titulo, descripcion, children, acciones }) => (
  <section className="profile-block">
    {(titulo || acciones) && (
      <header className="flex items-start justify-between gap-4">
        <div>
          {titulo && <h2>{titulo}</h2>}
          {descripcion && <p>{descripcion}</p>}
        </div>
        {acciones}
      </header>
    )}
    {children}
  </section>
);

export default SettingCard;
