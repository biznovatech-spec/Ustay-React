import { useEffect, useRef, useState } from 'react';
import { FiCamera, FiCheck, FiHome, FiMapPin, FiPlus, FiTrash2, FiArrowRight } from 'react-icons/fi';
import MapSelector from '../../MapSelector';
import Terminos from './Terminos';
import Vivienda from './Vivienda';

const campo = 'mt-2 block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-orange-100';

function Titulo({ titulo, children }) {
  return <>
    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{titulo}</h2>
    <p className="mt-2 mb-6 max-w-2xl text-[15px] leading-6 text-slate-600">{children}</p>
  </>;
}

export function Intro({ aceptado, onAceptar }) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
      <div>
        <Titulo titulo="Registra tu propiedad">Prepara la información de tu vivienda. Podrás registrar cuartos cuando un inspector apruebe la propiedad.</Titulo>
        <ul className="space-y-3 text-[15px] font-medium">
          {[[FiMapPin, 'Dirección y un punto de referencia'], [FiCamera, 'De 1 a 3 fotos recientes'], [FiHome, 'Número de pisos y reglas de la casa']].map(([Icono, texto]) =>
            <li key={texto} className="flex items-center gap-3"><span className="rounded-lg bg-orange-50 p-2.5 text-orange-700"><Icono size={18} /></span>{texto}</li>
          )}
        </ul>
        <Terminos aceptado={aceptado} onAceptar={onAceptar} />
      </div>
      <aside className="hidden self-stretch rounded-2xl bg-[#fff8f2] px-6 py-5 text-center md:flex md:flex-col md:justify-center">
        <Vivienda />
        <h3 className="mt-3 font-bold">Después del registro</h3>
        <p className="mx-auto mt-1 max-w-64 text-sm leading-5 text-slate-600">En Propiedades, selecciona <strong>Verificar</strong> para solicitar la revisión.</p>
      </aside>
    </div>
  );
}

export function Direccion({ datos, onCambio }) {
  return <>
    <Titulo titulo="¿Dónde está tu propiedad?">Incluye la calle, el número y el distrito para que el inspector pueda localizarla.</Titulo>
    <div className="grid items-start gap-6 md:grid-cols-[1.5fr_1fr]">
      <div className="space-y-6">
        {['direccion', 'referencia'].map((k, i) => (
          <label key={k} className="block text-sm font-bold">{i ? 'Punto de referencia' : 'Dirección completa'}
            <input className={campo} required maxLength={255} value={datos[k]} onChange={e => onCambio(k, e.target.value)}
              placeholder={i ? 'Frente al parque central' : 'Av. La Marina 174, San Miguel, Lima'} />
          </label>
        ))}
      </div>
      <aside className="rounded-xl bg-orange-50 p-6 text-sm leading-6">
        <FiMapPin size={24} className="mb-3 text-orange-700" />
        <h3 className="font-bold">Una referencia fácil de reconocer</h3>
        <p className="mt-2 text-slate-700">Menciona un parque, una esquina o un comercio cercano. Evita incluir teléfonos o códigos de acceso.</p>
      </aside>
    </div>
  </>;
}

export function Ubicacion({ coords, onCoords, direccion }) {
  return <>
    <Titulo titulo="Marca la entrada en el mapa">Toca el mapa para colocar o mover el marcador. También puedes continuar sin marcarlo.</Titulo>
    <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><FiMapPin className="shrink-0 text-orange-700" /><span className="break-all">{direccion}</span></div>
    <div className="isolate overflow-hidden rounded-xl border border-gray-200"><MapSelector selectedCoords={coords} onSelect={onCoords} /></div>
    <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-slate-600">
      <span role="status">{coords ? 'Punto seleccionado · ' + coords.lat.toFixed(5) + ', ' + coords.lng.toFixed(5) : 'Ubicación opcional'}</span>
      {coords && <button type="button" className="font-bold underline" onClick={() => onCoords(null)}>Quitar punto</button>}
    </div>
  </>;
}

function Foto({ archivo, indice, onQuitar }) {
  const imagen = useRef(null);
  useEffect(() => {
    const src = URL.createObjectURL(archivo);
    imagen.current.src = src;
    return () => URL.revokeObjectURL(src);
  }, [archivo]);
  return <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-100 md:aspect-[4/3]">
    <img ref={imagen} alt={'Foto ' + (indice + 1)} className="size-full object-cover" />
    {indice === 0 && <span className="absolute left-3 top-3 rounded-md bg-secondary px-3 py-1 text-xs font-bold text-white">Portada</span>}
    <button type="button" aria-label={'Quitar foto ' + (indice + 1)} onClick={onQuitar} className="absolute right-3 top-3 rounded-lg bg-white p-2.5 shadow hover:text-red-700"><FiTrash2 /></button>
  </div>;
}

export function Imagenes({ imagenes, onAgregar, onQuitar }) {
  const [aviso, setAviso] = useState('');
  function agregar(e) {
    const archivos = Array.from(e.target.files);
    e.target.value = '';
    if (archivos.some(a => !a.type.startsWith('image/'))) return setAviso('Selecciona solo imágenes.');
    if (archivos.length + imagenes.length > 3) return setAviso('Puedes guardar hasta 3 fotos. Selecciona menos archivos.');
    setAviso('');
    onAgregar(archivos);
  }
  return <>
    <Titulo titulo="Muestra tu propiedad">Sube de una a tres fotos recientes. La primera será la portada. Evita rostros y documentos visibles.</Titulo>
    <div className="grid gap-4 md:grid-cols-3">
      {imagenes.map((archivo, i) => <Foto key={i} archivo={archivo} indice={i} onQuitar={() => { setAviso(''); onQuitar(i); }} />)}
      {imagenes.length < 3 && <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50/60 text-sm font-bold hover:bg-orange-50 focus-within:ring-2 focus-within:ring-primary md:aspect-[4/3]">
        <FiPlus className="rounded-full bg-white p-2 text-orange-700 shadow-sm" size={40} />
        {imagenes.length ? 'Añadir fotos' : 'Seleccionar fotos'}
        <input type="file" multiple accept="image/*" className="sr-only" onChange={agregar} />
      </label>}
      {!imagenes.length && ['Espacios comunes', 'Cuartos'].map(t => <div key={t} className="hidden flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 text-sm text-slate-500 md:flex"><FiCamera size={23} />{t}</div>)}
    </div>
    <p className="mt-4 text-sm text-slate-600" role="status">{imagenes.length} de 3 fotos · Te recomendamos usar la fachada como portada.</p>
    {aviso && <p role="alert" className="mt-2 text-sm text-red-700">{aviso}</p>}
  </>;
}

export function InformacionExtra({ datos, onCambio, cantidad, coords }) {
  return <>
    <Titulo titulo="Últimos detalles">Completa la ficha y revisa los datos antes de registrar tu vivienda.</Titulo>
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div>
        <fieldset><legend className="mb-3 text-sm font-bold">Número de pisos</legend>
          <div className="flex gap-2">{['1','2','3','4','5'].map(n => (
            <label key={n} className="flex-1 cursor-pointer">
              <input className="peer sr-only" type="radio" name="pisos" value={n} checked={datos.pisos === n} onChange={() => onCambio('pisos', n)} />
              <span className="block rounded-lg border border-gray-300 py-3 text-center font-bold peer-checked:border-secondary peer-checked:bg-secondary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary">{n}</span>
            </label>
          ))}</div>
        </fieldset>
        <label className="mt-6 block text-sm font-bold">Reglas de la casa <span className="font-normal text-gray-500">(opcional)</span>
          <textarea className={campo} rows={4} value={datos.reglas} onChange={e => onCambio('reglas', e.target.value)} placeholder="Ejemplo: Mantener el silencio desde las 10 p. m." />
        </label>
      </div>
      <aside className="rounded-xl bg-orange-50 p-6 text-sm">
        <h3 className="mb-4 flex items-center gap-2 text-base font-bold"><FiHome /> Resumen de la propiedad</h3>
        <p className="break-words font-semibold">{datos.direccion}</p>
        <p className="mt-1 break-words text-slate-600">{datos.referencia}</p>
        <hr className="my-4 border-orange-200" />
        <p>{coords ? 'Ubicación marcada' : 'Sin punto en el mapa'}</p>
        <p className="mt-2">{cantidad} {cantidad === 1 ? 'foto' : 'fotos'}</p>
      </aside>
    </div>
  </>;
}

export function Listo({ nombre, onVolver }) {
  return <div role="status" className="mx-auto max-w-lg py-10 text-center">
    <FiCheck className="mx-auto mb-6 rounded-full bg-orange-50 p-4 text-orange-700" size={72} />
    <h2 className="text-3xl font-bold">Propiedad registrada</h2>
    <p className="my-5 leading-7 text-slate-600">{nombre ? nombre + ', tu' : 'Tu'} ficha ya está guardada. Selecciona <strong>Verificar</strong> en la tarjeta de la propiedad para solicitar una revisión. Cuando se apruebe, podrás registrar cuartos.</p>
    <button type="button" onClick={onVolver} className="inline-flex items-center gap-3 rounded-lg bg-secondary px-5 py-3 font-bold text-white">Ver mis propiedades <FiArrowRight /></button>
  </div>;
}
