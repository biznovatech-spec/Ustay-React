import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { simbolo } from '@/shared/moneda';
import { Button } from '@/presentation/components/common/Button';
import { numeroValido, precioValido } from './validacion';
import { useState } from 'react';
import { FiArrowRight, FiCamera, FiCheck, FiDollarSign, FiInfo, FiMapPin, FiPlus, FiWifi } from 'react-icons/fi';
import { SERVICIOS, buscarServicio } from '@/shared/servicios';
import Terminos from '../../TerminosRegistro';
import Foto from '../../FotoRegistro';
import Habitacion from './Habitacion';
import { cuantos, tp } from '@/i18n/panel';

const tipos = ['Simple', 'Compartido', 'Suite', 'Minidepartamento'];
const periodos = ['Mensual', 'Semestral', 'Anual'];
const campo = 'mt-2 block w-full min-w-0 rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-orange-100';
const condiciones = [
  ['Autorización', 'Registra solo cuartos de una propiedad verificada que tengas autorización para gestionar. Comprueba la dirección antes de continuar.'],
  ['Información del cuarto', 'Describe el espacio, su capacidad, medidas y estado actual con precisión. Indica si es compartido y qué zonas son de uso común.'],
  ['Fotografías', 'Usa imágenes actuales que tengas derecho a publicar. Evita rostros, documentos y pertenencias identificables. Autorizas a Viveaca a alojarlas en Cloudinary mediante enlaces públicos y mostrarlas junto a tu anuncio.'],
  ['Precio y servicios', 'Indica el alquiler para el periodo elegido. Detalla los cargos adicionales, las condiciones de los servicios y cualquier garantía exigida antes de acordar el alquiler.'],
  ['Disponibilidad y convivencia', 'El cuarto se registra como disponible. Actualiza el anuncio cuando cambien el precio, las condiciones o la disponibilidad. Respeta la privacidad de los ocupantes y evita condiciones discriminatorias.'],
  ['Gestión del anuncio', 'Puedes revisar el cuarto en tu panel y corregir su información. Si necesitas asistencia, consulta el Centro de ayuda de tu perfil. Registrar el cuarto no garantiza que se alquile.'],
];

function Titulo({ titulo, children }) {
  return <>
    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{titulo}</h2>
    <p className="mt-2 mb-6 max-w-2xl text-sm leading-6 text-slate-600">{children}</p>
  </>;
}

function Consejo({ titulo, children }) {
  return <aside className="min-w-0 rounded-xl bg-orange-50 p-6 text-sm leading-6 text-slate-700">
    <h3 className="mb-3 flex items-center gap-2 font-bold text-secondary"><FiInfo className="text-orange-700" size={19} />{titulo}</h3>
    {children}
  </aside>;
}

function Opciones({ titulo, opciones, valor, onCambio }) {
  return <fieldset className="min-w-0">
    <legend className="mb-2 text-sm font-bold">{titulo}</legend>
    <div className="flex flex-wrap gap-2">{opciones.map(opcion =>
      <label key={opcion} className="min-w-10 flex-1 cursor-pointer">
        <input type="radio" name={titulo} value={opcion} checked={opcion === valor} onChange={() => onCambio(opcion)} className="peer sr-only" />
        <span className="block rounded-lg border border-gray-300 py-3 text-center text-xs font-bold peer-checked:border-secondary peer-checked:bg-secondary peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-primary sm:text-sm">{tp(opcion)}</span>
      </label>)}</div>
  </fieldset>;
}

export function Intro({ aceptado, onAceptar, direccion }) {
  return <div className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
    <div>
      <Titulo titulo={tp('Registra tu cuarto')}>{tp('Crea un anuncio para que los interesados conozcan el espacio, el precio y lo que incluye el alquiler.')}</Titulo>
      <ul className="space-y-3 text-sm font-medium">
        {[[FiCamera, tp('Fotos recientes y medidas del cuarto')], [FiDollarSign, tp('Precio y periodo de pago')], [FiWifi, tp('Servicios disponibles y costos adicionales')]].map(([Icono, texto]) =>
          <li key={texto} className="flex items-center gap-3"><span className="rounded-lg bg-orange-50 p-2.5 text-orange-700"><Icono size={18} /></span>{texto}</li>
        )}
      </ul>
      <Terminos aceptado={aceptado} onAceptar={onAceptar} clausulas={condiciones} />
    </div>
    <aside className="flex min-w-0 flex-col justify-center self-stretch rounded-2xl bg-papel p-5 text-center">
      <div className="hidden md:block"><Habitacion /></div>
      <h3 className="flex items-center justify-center gap-2 font-bold md:mt-3"><FiMapPin /> {tp('Propiedad verificada')}</h3>
      <p className="mt-1 break-words text-sm text-slate-600">{direccion}</p>
    </aside>
  </div>;
}

export function TituloDescripcion({ datos, onCambio }) {
  return <>
    <Titulo titulo={tp('Presenta tu cuarto')}>{tp('El título aparecerá en los resultados. Describe qué hace especial al espacio.')}</Titulo>
    <div className="grid items-start gap-6 md:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0 space-y-5 text-sm font-bold">
        <label className="block">{tp('Título del anuncio')}
          <input className={campo} maxLength={150} value={datos.title} onChange={e => onCambio('title', e.target.value)} placeholder={tp('Cuarto amoblado con vista al parque')} />
        </label>
        <label className="block">{tp('Descripción')}
          <textarea className={campo} rows={4} value={datos.description} onChange={e => onCambio('description', e.target.value)} placeholder={tp('Cuenta qué muebles tiene y cómo es la iluminación.')} />
        </label>
      </div>
      <Consejo titulo={tp('Un ejemplo de descripción')}>{tp('Cuarto individual con cama, escritorio y armario. Recibe luz natural por las mañanas y comparte el baño con otra habitación.')}</Consejo>
    </div>
  </>;
}

export function Imagenes({ imagenes, onAgregar, onQuitar }) {
  const [aviso, setAviso] = useState('');
  function agregar(e) {
    const archivos = Array.from(e.target.files);
    e.target.value = '';
    if (archivos.some(a => !a.type.startsWith('image/'))) return setAviso(tp('Selecciona solo imágenes.'));
    setAviso('');
    onAgregar(archivos);
  }
  return <>
    <Titulo titulo={tp('Muestra el cuarto')}>{tp('Añade al menos una foto. La primera será la portada. Evita incluir personas y documentos.')}</Titulo>
    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
      {imagenes.map((archivo, i) => <Foto key={i} archivo={archivo} indice={i} onQuitar={() => onQuitar(i)} />)}
      <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-orange-300 bg-orange-50/60 text-sm font-bold hover:bg-orange-50 focus-within:ring-2 focus-within:ring-primary md:aspect-[4/3]">
        <FiPlus className="rounded-full bg-white p-2 text-orange-700 shadow-sm" size={40} />
        {imagenes.length ? tp('Añadir fotos') : tp('Seleccionar fotos')}
        <input type="file" multiple accept="image/*" className="sr-only" onChange={agregar} />
      </label>
      {!imagenes.length && [tp('Vista desde la entrada'), tp('Muebles y zonas comunes')].map(t =>
        <div key={t} className="hidden flex-col items-center justify-center gap-2 rounded-xl bg-gray-50 text-sm text-slate-600 md:flex"><FiCamera size={24} />{t}</div>)}
    </div>
    <p role="status" className="mt-4 text-sm text-slate-600">{cuantos(imagenes.length, '{{n}} foto seleccionada', '{{n}} fotos seleccionadas')}</p>
    {aviso && <p role="alert" className="text-sm text-red-700">{aviso}</p>}
  </>;
}

export function Detalles({ datos, onCambio, pisos }) {
  return <>
    <Titulo titulo={tp('Características del cuarto')}>{tp('Indica el tamaño y cómo identificar el cuarto dentro de la propiedad.')}</Titulo>
    <div className="grid gap-6 text-sm font-bold md:grid-cols-2">
      <label>{tp('Tipo de cuarto')}
        <SelectUI aria-label={tp('Tipo de cuarto')} value={datos.roomType} onChange={e => onCambio('roomType', e.target.value)}>
          <option value="">{tp('Selecciona el tipo')}</option>
          {tipos.map((t, i) => <option key={t} value={i + 1}>{tp(t)}</option>)}
        </SelectUI>
      </label>
      <label>{tp('Dimensiones')}
        <input className={campo} maxLength={50} placeholder="3 m × 4 m" value={datos.dimensions} onChange={e => onCambio('dimensions', e.target.value)} />
      </label>
      <label>{tp('Piso')}
        <SelectUI aria-label={tp('Piso')} value={datos.floor} onChange={e => onCambio('floor', e.target.value)}>
          <option value="">{tp('Selecciona el piso')}</option>
          {Array.from({ length: pisos || 5 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
        </SelectUI>
      </label>
      <label>{tp('Número de cuarto')}
        <input className={campo} type="number" min="1" max="2147483647" step="1" placeholder="201" value={datos.roomNumber} onChange={e => onCambio('roomNumber', e.target.value)} />
        {datos.roomNumber && !numeroValido(datos.roomNumber) && <span className="text-red-700">{tp('Usa un número entero mayor que cero.')}</span>}
      </label>
    </div>
  </>;
}

const monto = ({ precio, moneda }) => simbolo(moneda) + ' ' + (precioValido(precio) ? Number(precio.replace(',', '.')).toFixed(2) : '—');

export function Costo({ datos, onCambio }) {
  return <>
    <Titulo titulo={tp('Precio del alquiler')}>{tp('Escribe el importe total que se paga por el periodo seleccionado.')}</Titulo>
    <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0 space-y-6">
        <label className="block text-sm font-bold">{datos.moneda === 'USD' ? tp('Precio en dólares') : tp('Precio en soles')}
          <input className={campo} inputMode="decimal" placeholder="450.00" value={datos.precio} onChange={e => onCambio('precio', e.target.value)} />
        </label>
        {datos.precio && !precioValido(datos.precio) && <p role="alert" className="text-sm text-red-700">{tp('Indica un importe positivo con hasta 8 enteros y 2 decimales.')}</p>}
        <Opciones titulo={tp('Periodo de pago')} opciones={periodos} valor={datos.periodo} onCambio={v => onCambio('periodo', v)} />
      </div>
      <Consejo titulo={tp('Precio del anuncio')}>
        <p className="break-words text-2xl font-bold text-secondary">{monto(datos)}</p>
        <p className="mt-1">{tp(datos.periodo)}</p>
        <p className="mt-4">{tp('En el último paso podrás aclarar qué servicios se pagan aparte.')}</p>
      </Consejo>
    </div>
  </>;
}

export function InformacionExtra({ datos, onCambio }) {
  return <>
    <Titulo titulo={tp('Antes de mudarse')}>{tp('Añade las condiciones que necesita conocer quien está buscando un cuarto.')}</Titulo>
    <div className="grid gap-6 md:grid-cols-[1.5fr_1fr]">
      <label className="text-sm font-bold">{tp('Información adicional')}
        <textarea className={campo} rows={6} value={datos.extraInfo} onChange={e => onCambio('extraInfo', e.target.value)} placeholder={tp('Por ejemplo, se solicita un mes de garantía y se permite el uso de la cocina.')} />
      </label>
      <Consejo titulo={tp('Qué puedes incluir')}><ul className="list-disc space-y-2 pl-4"><li>{tp('Garantía y fecha de ingreso.')}</li><li>{tp('Reglas para visitas o mascotas.')}</li><li>{tp('Acceso a cocina o lavandería.')}</li></ul></Consejo>
    </div>
  </>;
}

export function Servicios({ servicios, onAlternar }) {
  return <>
    <Titulo titulo={tp('Servicios disponibles')}>{tp('Selecciona al menos uno. En el siguiente paso podrás especificar los costos.')}</Titulo>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {SERVICIOS.map(({ id, label, Icono }) => {
        const activo = servicios.includes(id);
        return <button key={id} type="button" aria-pressed={activo} onClick={() => onAlternar(id)}
          className="flex min-h-24 flex-col items-start gap-3 rounded-xl border border-gray-200 p-4 text-sm font-bold hover:border-orange-400 aria-pressed:border-primary aria-pressed:bg-orange-50">
          <span className="flex w-full justify-between"><Icono size={21} className="text-orange-700" />{activo && <FiCheck size={20} />}</span>{tp(label)}
        </button>;
      })}
    </div>
    <p role="status" className="mt-4 text-sm text-slate-600">{tp('{{n}} de {{total}} seleccionados', { n: servicios.length, total: SERVICIOS.length })}</p>
  </>;
}

export function DetalleServicios({ datos, direccion, imagenes, servicios, detalles, onCambio }) {
  return <>
    <Titulo titulo={tp('Revisa tu anuncio')}>{tp('Puedes añadir detalles opcionales de cada servicio. Puedes volver atrás para editar los datos.')}</Titulo>
    <div className="grid items-start gap-6 md:grid-cols-[1.4fr_1fr]">
      <div className="min-w-0 space-y-4">
        {servicios.map(id => {
          const { label, Icono } = buscarServicio(id);
          return <label key={id} className="block text-sm font-bold">
            <span className="flex items-center gap-2"><Icono className="text-orange-700" />{tp(label)}</span>
            <input className={campo} maxLength={255} placeholder={tp('Ej. Medidor independiente (opcional)')} value={detalles[id] || ''} onChange={e => onCambio(id, e.target.value)} />
          </label>;
        })}
      </div>
      <aside className="min-w-0 space-y-2 break-words rounded-xl bg-orange-50 p-5 text-sm">
        <Foto archivo={imagenes[0]} indice={0} />
        <h3 className="pt-2 text-lg font-bold">{datos.title}</h3>
        <p>{direccion}</p>
        <p>{tp('{{tipo}} · Piso {{piso}} · N.º {{numero}}', { tipo: tp(tipos[+datos.roomType - 1]), piso: datos.floor, numero: datos.roomNumber })}</p>
        <p>{datos.dimensions} · {cuantos(imagenes.length, '{{n}} foto', '{{n}} fotos')}</p>
        <p className="border-t border-orange-200 pt-3 font-bold">{monto(datos)} · {tp(datos.periodo)}</p>
        <details><summary className="cursor-pointer font-bold">{tp('Descripción y condiciones')}</summary><p className="my-2">{datos.description}</p><p>{datos.extraInfo}</p></details>
      </aside>
    </div>
  </>;
}

export function Listo({ titulo, onVolver }) {
  return <div role="status" className="mx-auto max-w-lg px-5 py-10 text-center">
    <FiCheck className="mx-auto mb-6 rounded-full bg-orange-50 p-4 text-orange-700" size={72} />
    <h2 className="text-3xl font-bold">{tp('Cuarto registrado')}</h2>
    <p className="my-5 break-words leading-7 text-slate-600">{tp('«{{titulo}}» se guardó como disponible. Desde Cuartos puedes editar el anuncio y actualizar su disponibilidad.', { titulo })}</p>
    <Button onClick={onVolver} className="rounded-lg">{tp('Ver mis cuartos')} <FiArrowRight /></Button>
  </div>;
}
