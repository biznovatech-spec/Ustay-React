import { Button } from '@/presentation/components/common/Button'
// barra de progreso del asistente
export const StepProgress = ({ paso, total }) => (
  <>
    <div className="flex gap-2 mb-4">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className={`flex-1 h-1 rounded-lg ${paso >= i + 1 ? 'bg-orange-500' : 'bg-gray-200'}`} />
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
    <Button variant="outline" type="button"  onClick={onBack}>
      {textoAtras}
    </Button>
    <Button
      type="button"
      onClick={onNext}
      disabled={deshabilitado}
>
      {textoSiguiente}
    </Button>
  </div>
);

export default WizardNav;
