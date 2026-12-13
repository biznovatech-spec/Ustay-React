// el marco blanco que envuelve cada bloque de ajustes
export const SettingCard = ({ titulo, descripcion, children, acciones }) => (
  <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
    {(titulo || acciones) && (
      <header className="mb-4 flex items-start justify-between gap-4">
        <div>
          {titulo && <h2 className="text-base font-semibold text-secondary">{titulo}</h2>}
          {descripcion && <p className="mt-1 text-sm text-gray-500">{descripcion}</p>}
        </div>
        {acciones}
      </header>
    )}
    {children}
  </section>
);

export default SettingCard;
