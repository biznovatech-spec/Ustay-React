import { Button } from '@/presentation/components/common/Button';
import Foto from '../../FotoRegistro';
import { useState } from 'react';
import { FiCamera, FiCheck, FiHome, FiMapPin, FiPlus, FiArrowRight } from 'react-icons/fi';
import MapSelector from '../../MapSelector';
import Cercanas from '@/presentation/components/geo/Cercanas';
import Terminos from './Terminos';
import Vivienda from './Vivienda';
import { cuantos, tp } from '@/i18n/panel';

const campo = 'mt-2 block w-full rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-orange-100';

function Titulo({ titulo, children }) {
  return <>
    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{titulo}</h2>
    <p className="mt-2 mb-6 max-w-2xl text-sm leading-6 text-slate-600">{children}</p>
  </>;
}

export function Intro({ aceptado, onAceptar }) {
  return (
    <div className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
      <div>
        <Titulo titulo={tp('Registra tu propiedad')}>{tp('Prepara la información de tu vivienda. Podrás registrar cuartos cuando un inspector apruebe la propiedad.')}</Titulo>
        <ul className="space-y-3 text-sm font-medium">
          {[[FiMapPin, tp('Dirección y un punto de referencia')], [FiCamera, tp('De 1 a 3 fotos recientes')], [FiHome, tp('Número de pisos y reglas de la casa')]].map(([Icono, texto]) =>
            <li key={texto} className="flex items-center gap-3"><span className="rounded-lg bg-orange-50 p-2.5 text-orange-700"><Icono size={18} /></span>{texto}</li>
          )}
        </ul>
        <Terminos aceptado={aceptado} onAceptar={onAceptar} />
      </div>
      <aside className="hidden self-stretch rounded-2xl bg-papel px-6 py-5 text-center md:flex md:flex-col md:justify-center">
        <Vivienda />
        <h3 className="mt-3 font-bold">{tp('Después del registro')}</h3>
        <p className="mx-auto mt-1 max-w-64 text-sm leading-5 text-slate-600">{tp('En Propiedades, selecciona')} <strong>{tp('Verificar')}</strong> {tp('para solicitar la revisión.')}</p>
      </aside>
    </div>
  );
}

export function Direccion({ datos, onCambio }) {
  return <>
    <Titulo titulo={tp('¿Dónde está tu propiedad?')}>{tp('Incluye la calle, el número y el distrito para que el inspector pueda localizarla.')}</Titulo>
    <div className="grid items-start gap-6 md:grid-cols-[1.5fr_1fr]">
      <div className="space-y-6">
        <label className="block text-sm font-bold">{tp('Nombre de la propiedad (opcional)')}
          <input className={campo} maxLength={120} value={datos.nombre ?? ''} onChange={e => onCambio('nombre', e.target.value)} />
        </label>
        {['direccion', 'referencia'].map((k, i) => (
          <label key={k} className="block text-sm font-bold">{i ? tp('Punto de referencia') : tp('Dirección completa')}
            <input className={campo} required maxLength={255} value={datos[k]} onChange={e => onCambio(k, e.target.value)}
              placeholder={i ? tp('Frente al parque central') : tp('Av. La Marina 174, San Miguel, Lima')} />
          </label>
        ))}
      </div>
      <aside className="rounded-xl bg-orange-50 p-6 text-sm leading-6">
        <FiMapPin size={24} className="mb-3 text-orange-700" />
        <h3 className="font-bold">{tp('Una referencia fácil de reconocer')}</h3>
        <p className="mt-2 text-slate-700">{tp('Menciona un parque, una esquina o un comercio cercano. Evita incluir teléfonos o códigos de acceso.')}</p>
      </aside>
    </div>
  </>;
}

export function Ubicacion({ coords, onCoords, direccion }) {
  return <>
    <Titulo titulo={tp('Marca la entrada en el mapa')}>{tp('Toca el mapa para colocar o mover el marcador. También puedes continuar sin marcarlo.')}</Titulo>
    <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><FiMapPin className="shrink-0 text-orange-700" /><span className="break-all">{direccion}</span></div>
    <div className="isolate overflow-hidden rounded-xl border border-gray-200"><MapSelector selectedCoords={coords} onSelect={onCoords} /></div>
    <Cercanas coords={coords} />
    <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-slate-600">
      <span role="status">{coords ? tp('Punto seleccionado · {{lat}}, {{lng}}', { lat: coords.lat.toFixed(5), lng: coords.lng.toFixed(5) }) : tp('Ubicación opcional')}</span>
      {coords && <button type="button" className="font-bold underline" onClick={() => onCoords(null)}>{tp('Quitar punto')}</button>}
    </div>
  </>;
}

export function Imagenes({ imagenes, onAgregar, onQuitar }) {
  const [aviso, setAviso] = useState('');
  function agregar(e) {
    const archivos = Array.from(e.target.files);
    e.target.value = '';
    if (archivos.some(a => !a.type.startsWith('image/'))) return setAviso(tp('Selecciona solo imágenes.'));
    if (archivos.length + imagenes.length > 3) return setAviso(tp('Puedes guardar hasta 3 fotos. Selecciona menos archivos.'));
    setAviso('');
    onAgregar(archivos);
  }
  return <>
    <Titulo titulo={tp('Muestra tu propiedad')}>{tp('Sube de una a tres fotos recientes. La primera será la portada. Evita rostros y documentos visibles.')}</Titulo>
    <div className="grid gap-4 md:grid-cols-3">
      {imagenes.map((archivo, i) => <Foto key={i} archivo={archivo} indice={i} onQuitar={() => { setAviso(''); onQuitar(i); }} />)}
      {imagenes.length < 3 && <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50/60 text-sm font-bold hover:bg-orange-50 focus-within:ring-2 focus-within:ring-primary md:aspect-[4/3]">
        <FiPlus className="rounded-full bg-white p-2 text-orange-700 shadow-sm" size={40} />
        {imagenes.length ? tp('Añadir fotos') : tp('Seleccionar fotos')}
        <input type="file" multiple accept="image/*" className="sr-only" onChange={agregar} />
      </label>}
      {!imagenes.length && [tp('Espacios comunes'), tp('Cuartos')].map(t => <div key={t} className="hidden flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 text-sm text-slate-500 md:flex"><FiCamera size={23} />{t}</div>)}
    </div>
    <p className="mt-4 text-sm text-slate-600" role="status">{tp('{{cantidad}} de 3 fotos · Te recomendamos usar la fachada como portada.', { cantidad: imagenes.length })}</p>
    {aviso && <p role="alert" className="mt-2 text-sm text-red-700">{aviso}</p>}
  </>;
}

export function InformacionExtra({ datos, onCambio, cantidad, coords }) {
  return <>
    <Titulo titulo={tp('Últimos detalles')}>{tp('Completa la ficha y revisa los datos antes de registrar tu vivienda.')}</Titulo>
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div>
        <fieldset><legend className="mb-3 text-sm font-bold">{tp('Número de pisos')}</legend>
          <div className="flex gap-2">{['1','2','3','4','5'].map(n => (
            <label key={n} className="flex-1 cursor-pointer">
              <input className="peer sr-only" type="radio" name="pisos" value={n} checked={datos.pisos === n} onChange={() => onCambio('pisos', n)} />
              <span className="block rounded-lg border border-gray-300 py-3 text-center font-bold peer-checked:border-secondary peer-checked:bg-secondary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary">{n}</span>
            </label>
          ))}</div>
        </fieldset>
        <label className="mt-6 block text-sm font-bold">{tp('Reglas de la casa')} <span className="font-normal text-gray-500">{tp('(opcional)')}</span>
          <textarea className={campo} rows={4} value={datos.reglas} onChange={e => onCambio('reglas', e.target.value)} placeholder={tp('Ejemplo: Mantener el silencio desde las 10 p. m.')} />
        </label>
      </div>
      <aside className="rounded-xl bg-orange-50 p-6 text-sm">
        <h3 className="mb-4 flex items-center gap-2 text-base font-bold"><FiHome /> {tp('Resumen de la propiedad')}</h3>
        <p className="break-words font-semibold">{datos.direccion}</p>
        <p className="mt-1 break-words text-slate-600">{datos.referencia}</p>
        <hr className="my-4 border-orange-200" />
        <p>{coords ? tp('Ubicación marcada') : tp('Sin punto en el mapa')}</p>
        <p className="mt-2">{cuantos(cantidad, '{{n}} foto', '{{n}} fotos')}</p>
      </aside>
    </div>
  </>;
}

export function Listo({ nombre, onVolver }) {
  return <div role="status" className="mx-auto max-w-lg py-10 text-center">
    <FiCheck className="mx-auto mb-6 rounded-full bg-orange-50 p-4 text-orange-700" size={72} />
    <h2 className="text-3xl font-bold">{tp('Propiedad registrada')}</h2>
    <p className="my-5 leading-7 text-slate-600">{nombre ? tp('{{nombre}}, tu ficha ya está guardada. Selecciona', { nombre }) : tp('Tu ficha ya está guardada. Selecciona')} <strong>{tp('Verificar')}</strong> {tp('en la tarjeta de la propiedad para solicitar una revisión. Cuando se apruebe, podrás registrar cuartos.')}</p>
    <Button onClick={onVolver} className="rounded-lg">{tp('Ver mis propiedades')} <FiArrowRight /></Button>
  </div>;
}
