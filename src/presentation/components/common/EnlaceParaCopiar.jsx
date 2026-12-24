export default function EnlaceParaCopiar({ enlace, onCerrar }) {
  if (!enlace) return null;
  return <div className="my-3 space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-sm">
    <p role="status">El navegador bloqueó la copia automática. Selecciona el enlace para copiarlo.</p>
    <input aria-label="Enlace público del cuarto" className="w-full rounded-lg border px-2 py-1"
      value={enlace} readOnly onFocus={e => e.currentTarget.select()} />
    <button type="button" className="underline" onClick={onCerrar}>Cerrar enlace</button>
  </div>;
}
