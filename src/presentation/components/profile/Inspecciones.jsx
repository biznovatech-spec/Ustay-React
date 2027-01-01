import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiChevronLeft, FiChevronRight, FiLayers, FiMapPin, FiMaximize2, FiRefreshCw, FiSearch, FiX } from 'react-icons/fi';
import { pendientes, resolver } from '@/infrastructure/services/property.service';
import { fotoPublica } from '@/shared/fotos';
import { fecha, nombrePropiedad } from '@/presentation/components/supervision/comun';
import { cuantos, tp } from '@/i18n/panel';

const normalizar = texto => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

function Foto({ src, numero }) {
  const visor = useRef(null);
  const [fallo, setFallo] = useState(false);
  const titulo = tp('Vista {{numero}}', { numero });
  if (fallo) return <div className="grid place-items-center rounded-xl bg-gray-100 p-3 text-xs">{tp('Foto {{numero}} no disponible', { numero })}</div>;
  return (
    <div>
      <button className="group relative block w-full overflow-hidden rounded-xl bg-gray-100" aria-label={tp('Ampliar foto {{numero}}', { numero })} onClick={() => visor.current.showModal()}>
        <img className="aspect-[4/3] w-full object-cover transition-transform group-hover:scale-105 sm:aspect-video" onError={() => setFallo(true)} src={src} alt={titulo} />
        <span className="absolute bottom-2 right-2 rounded-md bg-black/60 p-1.5 text-white"><FiMaximize2 /></span>
      </button>
      <dialog ref={visor} aria-label={titulo} className="m-auto max-w-[94vw] rounded-xl bg-secondary p-3 text-white backdrop:bg-black/75">
        <div className="mb-2 flex items-center justify-between pl-2">{titulo}
          <button aria-label={tp('Cerrar foto')} className="p-2" onClick={() => visor.current.close()}><FiX size={22} /></button>
        </div>
        <img src={src} alt={titulo} className="max-h-[75vh] rounded-lg object-contain" />
      </dialog>
    </div>
  );
}

const etiquetas = {
  nombre: 'Nombre', direccion: 'Dirección', referencia: 'Referencia', zona: 'Zona', n_pisos: 'Número de pisos',
  latitud: 'Latitud', longitud: 'Longitud', descripcion: 'Descripción', reglas: 'Reglas',
  foto: 'Foto 1', foto_2: 'Foto 2', foto_3: 'Foto 3',
};
const tipos = { nueva: 'Nueva propiedad', cambios: 'Cambios en propiedad', sin_historial: 'Sin historial de cambios' };

function CambiosRevision({ propiedad }) {
  if (propiedad.tipo_solicitud !== 'cambios') return null;
  const cambios = propiedad.cambios_revision ?? [];
  return <section className="rounded-xl border border-orange-100 bg-orange-50 p-4 text-sm">
    <h3 className="font-bold">{tp('Cambios solicitados')}</h3>
    {cambios.length ? <dl className="mt-2 space-y-3">{cambios.map(({ campo, antes, despues }) => (
      <div key={campo} className="break-words">
        <dt className="font-semibold">{tp(etiquetas[campo] ?? campo)}</dt>
        <dd>{tp('Antes · {{dato}}', { dato: antes ?? tp('Sin dato') })}</dd>
        <dd>{tp('Ahora · {{dato}}', { dato: despues ?? tp('Sin dato') })}</dd>
      </div>
    ))}</dl> : <p className="mt-2">{tp('Los datos coinciden con la versión anterior.')}</p>}
  </section>;
}

// quien puede decidirla: administracion los nombres; lo demas, el inspector asignado o cualquiera
const aCargo = p => p.revisa === 'administracion' ? tp('Lo decide administración') : p.asignada ? tp('Asignada a ti') : tp('Abierta a cualquier inspector');

function Solicitud({ propiedad: p, nota, editar, ocupado, setOcupado, alResolver }) {
  const [error, setError] = useState('');
  const fotos = [p.foto, p.foto_2, p.foto_3].filter(Boolean);

  async function responder(resultado) {
    if (resultado === 'Rechazado' && !nota.trim()) {
      setError(tp('Indica qué debe corregir el propietario.'));
      return;
    }
    const cual = p.nombre ? p.nombre + ', ' + p.direccion : p.direccion;
    if (!window.confirm(tp(resultado === 'Aprobado' ? '¿Aprobar la propiedad {{cual}}?' : '¿Rechazar la propiedad {{cual}}?', { cual }))) return;
    setOcupado(true);
    setError('');
    try {
      await resolver(p.propiedad_id, resultado, nota.trim());
      alResolver(p, resultado);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="text-gray-500">{[aCargo(p), p.fecha_programada && tp('Visita: {{fecha}}', { fecha: fecha(p.fecha_programada) })].filter(Boolean).join(' · ')}</span>
          <span className="flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-orange-800"><span className="size-2 rounded-full bg-primary" />{tp('Pendiente')}</span>
        </div>
        <div>
          <span className="text-sm font-semibold text-orange-800">{tp(tipos[p.tipo_solicitud] ?? tipos.sin_historial)}</span>
          <h2 className="text-xl font-bold">{p.nombre || p.direccion}</h2>
          {p.nombre && <p className="mt-1 text-sm text-gray-600">{p.direccion}</p>}
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
            {p.zona && <span className="flex items-center gap-2"><FiMapPin className="text-primary" />{p.zona}</span>}
            {!!p.n_pisos && <span className="flex items-center gap-2"><FiLayers className="text-primary" />{cuantos(p.n_pisos, '{{n}} piso', '{{n}} pisos')}</span>}
          </div>
        </div>
        <CambiosRevision propiedad={p} />
        {p.referencia && <p className="text-sm text-gray-600"><strong>{tp('Referencia')}</strong> · {p.referencia}</p>}
        {p.descripcion && <p className="text-sm leading-relaxed">{p.descripcion}</p>}
        {fotos.length ? <div className={'grid gap-2 sm:gap-3 ' + ['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3'][fotos.length]}>
          {fotos.map((src, i) => <Foto key={src + i} src={fotoPublica(src, p.propiedad_id, i)} numero={i + 1} />)}
        </div> : <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">{tp('Sin fotografías adjuntas.')}</p>}
      </div>
      <div className="border-t border-gray-100 p-5 sm:p-6">
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="observaciones" className="font-bold">{tp('Observaciones')}</label>
          <span className="text-xs text-gray-500">{nota.length}/500</span>
        </div>
        <textarea id="observaciones" disabled={ocupado} className="block w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-primary" rows={3}
          placeholder={tp('Describe lo que revisaste y los ajustes necesarios…')} maxLength={500} value={nota}
          onChange={e => { editar(e.target.value); setError(''); }} />
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-gray-600">{tp('Para rechazar, indica el motivo.')}</p>
          <div className="flex flex-wrap gap-2">
            <button disabled={ocupado} onClick={() => responder('Rechazado')} data-variant="outline" className="ui-button text-rojo"><FiX />{tp('Rechazar')}</button>
            <button disabled={ocupado} onClick={() => responder('Aprobado')} className="ui-button"><FiCheck />{tp('Aprobar')}</button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Inspecciones() {
  const [lista, setLista] = useState(null);
  const [aviso, setAviso] = useState('');
  const [version, setVersion] = useState(0);
  const [busqueda, buscar] = useState('');
  const [indice, ir] = useState(0);
  const [notas, setNotas] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let vigente = true;
    pendientes().then(({ propiedades }) => {
      if (vigente) setLista(propiedades);
    }).catch(e => { if (vigente) setError(e.message); });
    return () => { vigente = false; };
  }, [version]);

  const filtro = normalizar(busqueda);
  const resultados = (lista ?? []).filter(p => normalizar(['#' + p.propiedad_id, p.nombre, p.direccion, p.zona, p.referencia, tp(tipos[p.tipo_solicitud])].join(' ')).includes(filtro));
  const actual = resultados[indice];
  const cargando = lista === null && !error;

  function completar(propiedad, resultado) {
    const id = propiedad.propiedad_id;
    setLista(prev => prev.filter(p => p.propiedad_id !== id));
    setNotas(prev => ({ ...prev, [id]: '' }));
    ir(Math.max(0, Math.min(indice, resultados.length - 2)));
    setAviso(tp(resultado === 'Aprobado' ? '{{nombre}} quedó aprobada.' : '{{nombre}} quedó rechazada.', { nombre: nombrePropiedad(propiedad) }));
  }

  return (
    <section className="space-y-4 break-words text-secondary">
      <div className="flex justify-end">
        <button disabled={ocupado || cargando} data-variant="outline" className="ui-button" onClick={() => {
          setLista(null); setError(''); setAviso(''); ir(0); setVersion(v => v + 1);
        }}><FiRefreshCw className={cargando ? 'animate-spin' : ''} />{tp('Actualizar')}</button>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
      {(aviso || cargando) && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{aviso || tp('Cargando solicitudes…')}</p>}
      {lista?.length === 0 && <p className="rounded-xl bg-white p-8 text-center">{tp('No hay solicitudes pendientes.')}</p>}
      {!!lista?.length && <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex min-w-40 flex-auto items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 focus-within:border-primary">
            <FiSearch className="text-gray-500" />
            <input type="search" aria-label={tp('Buscar propiedad')} disabled={ocupado} placeholder={tp('Buscar propiedad')} className="min-w-0 flex-1 text-sm outline-none" value={busqueda} onChange={e => { buscar(e.target.value); ir(0); }} />
          </label>
          <div className="flex items-center gap-2 text-sm font-semibold">
            {actual && <span className="mr-1">{tp('{{indice}} de {{cantidad}}', { indice: indice + 1, cantidad: resultados.length })}</span>}
            <button aria-label={tp('Anterior')} disabled={ocupado || !indice} onClick={() => ir(indice - 1)} className="rounded-lg border border-gray-200 bg-white p-2.5 disabled:opacity-40"><FiChevronLeft /></button>
            <button aria-label={tp('Siguiente')} disabled={ocupado || indice + 1 >= resultados.length} onClick={() => ir(indice + 1)} className="rounded-lg border border-gray-200 bg-white p-2.5 disabled:opacity-40"><FiChevronRight /></button>
          </div>
        </div>
        {actual ? <Solicitud key={actual.propiedad_id} propiedad={actual} nota={notas[actual.propiedad_id] ?? ''}
          editar={valor => setNotas(prev => ({ ...prev, [actual.propiedad_id]: valor }))}
          ocupado={ocupado} setOcupado={setOcupado} alResolver={completar} />
          : <p className="rounded-xl bg-white p-6 text-center">{tp('Sin coincidencias. Prueba con otra dirección.')}</p>}
      </>}
    </section>
  );
}
