import { simbolo } from '@/shared/moneda';
import { Button } from '@/presentation/components/common/Button';
import { useEffect, useRef, useState } from 'react';
import { fotoPublica } from '@/shared/fotos';
import '../ims.css';
import { FiArrowLeft, FiCheckCircle, FiEdit2, FiEye, FiLayers, FiMapPin, FiGrid, FiImage, FiMaximize2, FiSave, FiUpload, FiX } from 'react-icons/fi';
import { cuantos, tp } from '@/i18n/panel';

export function EditPanel({ propiedad, datos, tipo, fotos, servicios, estado, partes, guardar, guardando, hecho, cancelar, feedback, children }) {
  // la vista previa ensena lo que vera el visitante, no la url guardada
  const portadaCruda = useImagen(fotos[0]);
  const portada = typeof portadaCruda === 'string' ? fotoPublica(portadaCruda, datos.id) : portadaCruda;
  const titulo = propiedad ? datos.nombre || datos.direccion : datos.nombre;
  const precio = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(Number(datos.precio || 0));
  const id = propiedad ? 'edit-property-form' : 'edit-room-form';
  const color = estado === 'Verificado' ? 'text-emerald-700' : estado === 'Disponible' ? 'text-green-600' : 'text-red-600';
  return (
    <main className="ims-editor">
      <section className="ims-editor-main">
        <header className="ims-editor-head">
          <span><FiEdit2 size={20} /></span>
          <div>
            <p>{propiedad ? tp('Mis propiedades') : tp('Mis cuartos')}</p>
            <h1>{propiedad ? tp('Editar propiedad') : tp('Editar cuarto')}</h1>
          </div>
        </header>
        {partes && <nav className="ims-editor-partes" aria-label={tp('Partes del formulario')}>
          {partes.map(([ancla, nombre]) => <a key={ancla} href={'#' + ancla}>{tp(nombre)}</a>)}
        </nav>}
        <form id={id} noValidate={propiedad} onSubmit={guardar} className="p-5 text-sm sm:p-7 [&_h2>svg]:size-5 [&_h2]:tracking-tight [&_input]:transition-colors [&_select]:transition-colors [&_textarea]:transition-colors [&_input:focus]:bg-gray-50 [&_textarea:focus]:bg-gray-50 [&_label]:font-semibold [&_label.block]:mb-2 [&_input]:rounded-lg [&_select]:rounded-lg [&_textarea]:rounded-lg [&_input]:border-gray-300 [&_textarea]:border-gray-300 [&_select]:border-gray-300 [&_input]:py-2.5 [&_select]:py-2.5 [&_input:focus]:outline-secondary [&_textarea:focus]:outline-secondary [&_select:focus]:outline-secondary">
          {children}
        </form>
      </section>
      <aside aria-label={tp('Vista previa')} className="ims-editor-side">
        <h2><FiEye size={18} />{tp('Vista previa')}</h2>
        <div className="ims-editor-portada">
          {portada ? <img className="absolute inset-0 size-full object-cover" alt={tp('Portada')} src={portada} />
            : <div className="text-center"><FiImage size={28} className="mx-auto mb-2" />{tp('Sin fotografía')}</div>}
          {fotos.length > 0 && <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-tinta/85 px-2.5 py-1 text-xs text-white"><FiImage />{fotos.length}</span>}
        </div>
        <div className="ims-editor-resumen">
          <h3 className="line-clamp-2 break-words">{titulo || (propiedad ? tp('Dirección de la propiedad') : tp('Nombre del cuarto'))}</h3>
          {propiedad ? <>
            {datos.referencia && <p className="flex items-start gap-2 text-gray-600"><FiMapPin className="mt-1 shrink-0" /><span className="line-clamp-2 break-all">{datos.referencia}</span></p>}
            <p className="flex items-center gap-2"><FiLayers />{cuantos(datos.pisos || '—', '{{n}} piso', '{{n}} pisos')}</p>
          </> : <>
            <p className="flex flex-wrap items-center gap-2 text-gray-600"><FiGrid />{tp(tipo)} · {cuantos(servicios, '{{n}} servicio', '{{n}} servicios')}</p>
            <p className="flex flex-wrap items-baseline gap-2"><strong className="text-xl">{simbolo(datos.moneda)} {precio}</strong><span className="text-gray-600">{tp(datos.periodo)}</span></p>
          </>}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-linea pt-4">
            <span className="text-gray-600">{propiedad ? tp('Verificación') : tp('Disponibilidad')}</span>
            <strong className={'flex items-center gap-1.5 rounded-full bg-arena px-3 py-1 text-xs ' + color}>
              {['Verificado','Disponible'].includes(estado) ? <FiCheckCircle /> : <span className="size-1.5 rounded-full bg-current" />}{tp(estado)}
            </strong>
          </div>
        </div>
        <div className="ims-editor-pie">
          {feedback && <div className="col-span-2">{feedback}</div>}
          <Button variant="outline" disabled={guardando || Boolean(hecho)} onClick={cancelar} className="px-2"><FiArrowLeft />{tp('Cancelar')}</Button>
          <Button type="submit" form={id} disabled={guardando || Boolean(hecho)} hecho={hecho && tp('Guardado')} className="px-2"><FiSave />{guardando ? tp('Guardando…') : tp('Actualizar')}</Button>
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
  const guardada = useImagen(archivo);
  // las de relleno se ensenan como las vera el visitante, no como se guardaron
  const url = typeof guardada === 'string' ? fotoPublica(guardada, numero, numero - 1) : guardada;
  return <div className="ims-foto-tile">
    <button type="button" aria-label={tp('Ver foto {{n}}', { n: numero })} className="size-full" onClick={() => visor.current.showModal()}>
      {url && <img className="size-full object-cover" alt="" src={url} />}
      {numero === 1 && <span className="absolute left-2 top-2 rounded-lg bg-tinta/85 px-2.5 py-1 text-xs font-semibold text-white">{tp('Portada')}</span>}
      <FiMaximize2 className="absolute bottom-2 left-2 size-7 rounded-lg bg-tinta/70 p-1.5 text-white" />
    </button>
    <button type="button" aria-label={tp('Quitar foto {{n}}', { n: numero })} className="ims-foto-quitar" onClick={quitar}><FiX /></button>
    <dialog ref={visor} className="m-auto max-w-[92vw] rounded-xl bg-white p-3 backdrop:bg-black/60" aria-label={tp('Foto {{n}}', { n: numero })}>
      <button type="button" aria-label={tp('Cerrar')} className="mb-2 ml-auto block p-2" onClick={() => visor.current.close()}><FiX size={18} /></button>
      {url && <img className="max-h-[75vh] object-contain" alt={tp('Foto {{n}}', { n: numero })} src={url} />}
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
      avisar(tp('Puedes guardar hasta {{limite}} fotos. Quita una antes de agregar más.', { limite }));
      return;
    }
    avisar('');
    agregar(prev => [...prev, ...archivos]);
  }
  return <section className="my-6 border-t border-linea pt-6">
    <h2 id="fotos" className="mb-4"><FiImage />{tp('Fotografías')} {limite && <span className="text-sm font-normal text-suave">{fotos.length}/{limite}</span>}</h2>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {fotos.map((archivo, i) => <Foto key={(archivo.name || archivo) + i} archivo={archivo} numero={i+1} quitar={() => { quitar(i); avisar(''); }} />)}
      {(!limite || fotos.length < limite) && <label className="ims-foto-subir">
        <FiUpload size={18} />{tp('Agregar fotos')}<input type="file" multiple accept="image/*" className="sr-only" onChange={elegir} />
      </label>}
    </div>
    {error && <p role="alert" className="mt-2 text-red-600">{error}</p>}
  </section>;
}
