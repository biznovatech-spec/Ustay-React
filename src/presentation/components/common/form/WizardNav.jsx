// barra de progreso del asistente
export const StepProgress = ({ paso, total }) => (
  <>
    <div className="flex gap-2 mb-4">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={`flex-1 h-1 rounded ${paso >= i + 1 ? 'bg-orange-500' : 'bg-gray-200'}`} />
      ))}
    </div>
    <div className="text-sm text-orange-600 mb-4">
      {paso} de {total}
    </div>
  </>
);

// los dos botones que cierran cada paso
export const WizardNav = ({
  onBack,
  onNext,
  textoAtras = 'Anterior',
  textoSiguiente = 'Siguiente',
  deshabilitado = false,
  alineacion = 'center',
}) => (
  <div className={`flex ${alineacion === 'between' ? 'justify-between' : 'justify-center'} gap-4 mt-6`}>
    <button type="button" className="border px-4 py-2 rounded hover:bg-gray-100" onClick={onBack}>
      {textoAtras}
    </button>
    <button
      type="button"
      className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 disabled:opacity-50"
      onClick={onNext}
      disabled={deshabilitado}
    >
      {textoSiguiente}
    </button>
  </div>
);

export default WizardNav;
