import { useEffect, useRef } from 'react';
import { FiCheck, FiArrowRight, FiArrowLeft } from 'react-icons/fi';

function Progreso({ paso, etapas }) {
  return (
    <ol className="flex items-start border-b border-gray-200 px-2 py-5 sm:px-8 sm:py-6" aria-label="Progreso del registro">
      {etapas.map((titulo, i) => {
        const numero = i + 1;
        return (
          <li aria-label={titulo} key={titulo} aria-current={paso === numero ? 'step' : undefined}
            className="relative flex min-w-0 flex-1 flex-col items-center gap-2">
            {numero < etapas.length && <span aria-hidden className={'absolute left-[calc(50%+20px)] top-3.5 sm:top-4 h-0.5 w-[calc(100%-40px)] ' + (numero < paso ? 'bg-primary' : 'bg-gray-200')} />}
            <span className={'grid size-7 sm:size-8 place-items-center rounded-full text-sm font-bold ' + (numero === paso
              ? 'bg-secondary text-white ring-2 ring-primary ring-offset-2'
              : numero < paso ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-500')}>
              {numero < paso ? <FiCheck aria-label="Completado" /> : numero}
            </span>
            <span className={(etapas.length > 5 ? 'hidden md:block ' : '') + 'text-[11px] sm:text-sm ' + (paso === numero ? 'font-bold text-orange-800' : 'font-medium text-slate-600')}>{titulo}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function PanelRegistro({ titulo, paso, etapas, actual, error, registrando, atras, siguiente, children }) {
  const panel = useRef(null);
  const pasoPrevio = useRef(paso);
  useEffect(() => {
    if (pasoPrevio.current === paso) return;
    pasoPrevio.current = paso;
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView?.({ block: 'start' });
  }, [paso]);

  return (
    <section ref={panel} tabIndex={-1} aria-label={titulo}
      className="ims-superficie ims-registro mx-auto max-w-5xl rounded-2xl border border-gray-200 bg-white text-secondary shadow-sm outline-none">
      {actual ? <>
        <Progreso paso={paso} etapas={etapas} />
        <div className="px-5 py-6 sm:px-10 sm:py-8">
          <p aria-live="polite" className="mb-2 text-xs font-bold uppercase tracking-widest text-orange-800">Paso {paso} de {etapas.length}</p>
          {actual.contenido}
          {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-5 text-sm font-bold sm:px-10">
          <button type="button" disabled={registrando} onClick={atras} className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-3 hover:bg-gray-50 sm:px-5">
            <FiArrowLeft /> {actual.textoAtras || 'Atrás'}
          </button>
          <button type="button" disabled={!actual.listo || registrando} onClick={actual.alEnviar || siguiente}
            className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-3 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600 sm:px-6">
            {actual.textoSiguiente || 'Continuar'} <FiArrowRight />
          </button>
        </footer>
      </> : children}
    </section>
  );
}
