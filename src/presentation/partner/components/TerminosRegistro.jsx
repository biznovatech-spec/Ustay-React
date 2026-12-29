import { useRef } from 'react';
import { FiFileText, FiX } from 'react-icons/fi';
import i18next from '@/i18n';
import { tp } from '@/i18n/panel';

export default function TerminosRegistro({ aceptado, onAceptar, clausulas }) {
  const dialogo = useRef(null);
  return (
    <div className="mt-6 border-t border-slate-200 pt-5">
{import.meta.env.DEV && <div className="my-3 flex flex-wrap gap-3 text-xs font-semibold underline"><a href="/legal/listings" target="_blank" rel="noreferrer">{tp('Política de publicaciones · Borrador')}</a><a href="/safety" target="_blank" rel="noreferrer">{tp('Seguridad')}</a></div>}
      <button type="button" aria-haspopup="dialog" onClick={() => dialogo.current.showModal()}
        className="flex items-center gap-2 text-left text-sm font-bold underline underline-offset-4 hover:text-orange-800">
        <FiFileText aria-hidden /> {tp('Términos y condiciones de registro')}
      </button>
      <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={aceptado}
          onChange={e => onAceptar(e.target.checked)} />
        {tp('He leído y acepto los términos y condiciones.')}
      </label>
      <dialog ref={dialogo} aria-labelledby="titulo-terminos" className="m-auto w-[min(92vw,640px)] rounded-2xl text-secondary shadow-xl backdrop:bg-slate-950/55">
        <div className="flex max-h-[85dvh] flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-gray-200 p-5">
            <h2 id="titulo-terminos" className="text-xl font-bold">{tp('Términos y condiciones de registro')}</h2>
            <button type="button" aria-label={tp('Cerrar')} className="p-2" onClick={() => dialogo.current.close()}><FiX size={20} /></button>
          </header>
          <div tabIndex={0} className="overflow-auto px-6 pb-6 text-sm leading-6 text-gray-700">
            {i18next.resolvedLanguage !== 'es' && <p className="mt-5">{tp('Estas condiciones solo están en español.')}</p>}
            {clausulas.map(([titulo, texto], i) => (
              <section key={titulo}>
                <h3 className="mb-1 mt-5 font-bold text-secondary">{i + 1}. {titulo}</h3>
                <p>{texto}</p>
              </section>
            ))}
          </div>
          <footer className="flex items-center justify-between gap-3 border-t border-gray-200 p-5 text-sm font-bold">
            <button type="button" onClick={() => dialogo.current.close()}>{tp('Volver')}</button>
            <button type="button" className="ui-button"
              onClick={() => { onAceptar(true); dialogo.current.close(); }}>{tp('Aceptar términos')}</button>
          </footer>
        </div>
      </dialog>
    </div>
  );
}
