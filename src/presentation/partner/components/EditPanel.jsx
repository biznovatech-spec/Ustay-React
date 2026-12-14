import { Button } from '@/presentation/components/common/Button';
import { useEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiCheckCircle, FiEdit2, FiEye, FiLayers, FiMapPin, FiGrid, FiImage, FiMaximize2, FiSave, FiUpload, FiX } from 'react-icons/fi';

export function EditPanel({ propiedad, datos, tipo, fotos, servicios, estado, guardar, guardando, cancelar, feedback, children }) {
  const portada = useImagen(fotos[0]);
  const titulo = propiedad ? datos.nombre || datos.direccion : datos.nombre;
  const precio = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(Number(datos.precio || 0));
  const id = propiedad ? 'edit-property-form' : 'edit-room-form';
  const color = estado === 'Verificado' ? 'text-emerald-700' : estado === 'Disponible' ? 'text-green-600' : 'text-red-600';
  return (
    <main className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-8 max-lg:pb-28 text-secondary sm:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(290px,1fr)]">
      <section className="min-w-0 rounded-2xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 rounded-t-2xl bg-secondary px-5 py-5 text-white sm:px-7">
          <span className="grid size-10 place-items-center rounded-xl bg-white/10"><FiEdit2 size={20} /></span>
          <div>
            <p className="mb-0.5 text-xs font-semibold uppercase tracking-widest text-white/75">{propiedad ? 'Mis propiedades' : 'Mis cuartos'}</p>
            <h1 className="text-xl font-bold sm:text-2xl">{propiedad ? 'Editar propiedad' : 'Editar cuarto'}</h1>
          </div>
        </header>
        <form id={id} noValidate={propiedad} onSubmit={guardar} className="p-5 text-sm sm:p-7 [&_h2>svg]:size-5 [&_h2]:tracking-tight [&_input]:transition-colors [&_select]:transition-colors [&_textarea]:transition-colors [&_input:focus]:bg-gray-50 [&_textarea:focus]:bg-gray-50 [&_label]:font-semibold [&_label.block]:mb-2 [&_input]:rounded-lg [&_select]:rounded-lg [&_textarea]:rounded-lg [&_input]:border-gray-300 [&_textarea]:border-gray-300 [&_select]:border-gray-300 [&_input]:py-2.5 [&_select]:py-2.5 [&_input:focus]:outline-secondary [&_textarea:focus]:outline-secondary [&_select:focus]:outline-secondary">
          {children}
        </form>
      </section>
      <aside aria-label="Vista previa" className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white text-sm shadow-sm lg:sticky lg:top-5">
        <h2 className="flex items-center gap-2 px-5 py-4 font-bold"><FiEye size={18} />Vista previa</h2>
        <div className="relative grid aspect-[2/1] place-items-center overflow-hidden bg-gray-100">
          {portada ? <img className="absolute inset-0 size-full object-cover" alt="Portada" src={portada} />
            : <div className="text-center text-gray-500"><FiImage size={28} className="mx-auto mb-2" />Sin fotografía</div>}
          {fotos.length > 0 && <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-md bg-secondary/80 px-2 py-1 text-xs text-white"><FiImage />{fotos.length}</span>}
        </div>
        <div className="space-y-3 p-5">
          <h3 className="line-clamp-2 break-words text-lg font-bold leading-snug">{titulo || (propiedad ? 'Dirección de la propiedad' : 'Nombre del cuarto')}</h3>
          {propiedad ? <>
            {datos.referencia && <p className="flex items-start gap-2 text-gray-600"><FiMapPin className="mt-1 shrink-0" /><span className="line-clamp-2 break-all">{datos.referencia}</span></p>}
            <p className="flex items-center gap-2"><FiLayers />{datos.pisos || '—'} {Number(datos.pisos) === 1 ? 'piso' : 'pisos'}</p>
          </> : <>
            <p className="flex flex-wrap items-center gap-2 text-gray-600"><FiGrid />{tipo} · {servicios} {servicios === 1 ? 'servicio' : 'servicios'}</p>
            <p className="flex flex-wrap items-baseline gap-2"><strong className="text-xl">S/ {precio}</strong><span className="text-gray-600">{datos.periodo}</span></p>
          </>}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-4">
            <span className="text-gray-600">{propiedad ? 'Verificación' : 'Disponibilidad'}</span>
            <strong className={'flex items-center gap-1.5 rounded-full bg-gray-50 px-3 py-1 text-xs ' + color}>
              {['Verificado','Disponible'].includes(estado) ? <FiCheckCircle /> : <span className="size-1.5 rounded-full bg-current" />}{estado}
            </strong>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-gray-200 bg-gray-50 p-4 font-semibold max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-[1100] max-lg:pb-[max(1rem,env(safe-area-inset-bottom))]">
          {feedback && <div className="col-span-2">{feedback}</div>}
          <Button variant="outline" disabled={guardando} onClick={cancelar} className="flex items-center justify-center gap-2 px-2 rounded-lg border border-gray-400 bg-white py-3 hover:bg-white"><FiArrowLeft />Cancelar</Button>
          <Button type="submit" form={id} disabled={guardando} className="flex items-center justify-center gap-2 px-2 rounded-lg bg-secondary py-3 text-white hover:shadow-md disabled:opacity-50"><FiSave />{guardando ? 'Guardando…' : 'Actualizar'}</Button>
        </div>
      </aside>
    </main>
  );
}

function useImagen(archivo) {
  const [local, setLocal] = useState(null);
  useEffect(() => {
    if (!(archivo instanceof File)) return;
    const url = URL.createObjectURL(archivo);
    setLocal({ archivo, url });
    return () => URL.revokeObjectURL(url);
  }, [archivo]);
  return typeof archivo === 'string' ? archivo : local?.archivo === archivo ? local?.url : null;
}

function Foto({ archivo, quitar, numero }) {
  const visor = useRef(null);
  const url = useImagen(archivo);
  return <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-gray-100">
    <button type="button" aria-label={'Ver foto ' + numero} className="size-full" onClick={() => visor.current.showModal()}>
      {url && <img className="size-full object-cover" alt="" src={url} />}
      {numero === 1 && <span className="absolute left-2 top-2 rounded-md bg-secondary/80 px-2 py-1 text-xs font-semibold text-white">Portada</span>}
      <FiMaximize2 className="absolute bottom-2 left-2 size-6 rounded bg-secondary/70 p-1 text-white" />
    </button>
    <button type="button" aria-label={'Quitar foto ' + numero} className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow hover:text-red-600" onClick={quitar}><FiX /></button>
    <dialog ref={visor} className="m-auto max-w-[92vw] rounded-xl bg-white p-3 backdrop:bg-black/60" aria-label={'Foto ' + numero}>
      <button type="button" aria-label="Cerrar" className="mb-2 ml-auto block p-2" onClick={() => visor.current.close()}><FiX size={18} /></button>
      {url && <img className="max-h-[75vh] object-contain" alt={'Foto ' + numero} src={url} />}
    </dialog>
  </div>;
}

export function FotosEditor({ imagenes, nuevas, agregar, quitar, limite }) {
  const fotos = [...imagenes, ...nuevas];
  const [error, avisar] = useState('');
  function elegir(e) {
    const archivos = Array.from(e.target.files);
    e.target.value = '';
    if (limite && fotos.length + archivos.length > limite) {
      avisar('Puedes guardar hasta ' + limite + ' fotos. Quita una antes de agregar más.');
      return;
    }
    avisar('');
    agregar(prev => [...prev, ...archivos]);
  }
  return <section className="my-5 border-t border-gray-200 pt-5">
    <h2 className="mb-3 flex items-center gap-2 text-base font-bold"><FiImage />Fotografías {limite && <span className="text-xs font-medium text-gray-600">{fotos.length}/{limite}</span>}</h2>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {fotos.map((archivo, i) => <Foto key={(archivo.name || archivo) + i} archivo={archivo} numero={i+1} quitar={() => { quitar(i); avisar(''); }} />)}
      {(!limite || fotos.length < limite) && <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-400 bg-gray-50 text-center focus-within:ring-2">
        <FiUpload size={18} />Agregar fotos<input type="file" multiple accept="image/*" className="sr-only" onChange={elegir} />
      </label>}
    </div>
    {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
  </section>;
}
