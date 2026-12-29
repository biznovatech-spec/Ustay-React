import { useEffect, useRef, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { TIPOS_FOTO } from '@/infrastructure/services/documento.service';
import { abrirFotoInventario } from '@/infrastructure/services/premium.service';
import { useEnvio } from './contexto';
import { Fallo } from './piezas';
import { MAX_FOTOS } from './comparacion';
import { tp } from '@/i18n/panel';

function Visor({ foto, titulo, cerrar }) {
  const visor = useRef(null);
  useEffect(() => { visor.current.showModal(); return () => URL.revokeObjectURL(foto); }, [foto]);
  return <dialog ref={visor} className="premium-visor" aria-label={titulo} onClose={cerrar}>
    <button type="button" aria-label={tp('Cerrar')} onClick={() => visor.current.close()}><FiX size={18} /></button>
    <img src={foto} alt={titulo} />
  </dialog>;
}

// son privadas: cada una se pide al abrirla y no se queda en el navegador
export function Fotos({ ids = [], articulo, quitar }) {
  const { ocupado, error, enviar } = useEnvio();
  const [vista, ver] = useState(null);
  if (!ids.length) return null;
  return <div className="premium-fotos">
    <div className="premium-atajos">{ids.map((id, i) => <span key={id}>
      <button type="button" disabled={ocupado} aria-label={tp('Foto {{n}} de {{nombre}}', { n: i + 1, nombre: articulo })}
        onClick={() => enviar(async () => ver({ id, n: i + 1, url: URL.createObjectURL(await abrirFotoInventario(id)) }))}>{tp('Foto {{n}}', { n: i + 1 })}</button>
      {quitar && <button type="button" className="premium-quitar" disabled={ocupado} aria-label={tp('Quitar foto {{n}} de {{nombre}}', { n: i + 1, nombre: articulo })}
        onClick={() => enviar(() => quitar(id))}><FiX aria-hidden /></button>}
    </span>)}</div>
    <Fallo>{error}</Fallo>
    {vista && <Visor key={vista.id} foto={vista.url} titulo={tp('Foto {{n}} de {{nombre}}', { n: vista.n, nombre: articulo })} cerrar={() => ver(null)} />}
  </div>;
}

// una foto que no subio se queda aqui, con el borrador intacto, hasta que se reintente o se quite
export function Subidas({ articulo, cuantas, pendientes, subir, reintentar, soltar }) {
  return <>
    {pendientes.map((p) => <p key={p.clave} className="premium-subida" role={p.fallo ? 'alert' : 'status'}>
      <span>{p.archivo.name}</span>
      {p.fallo ? <><span className="premium-error">{tp('No se subió. {{motivo}}', { motivo: p.fallo })}</span>
        <span className="premium-atajos"><button type="button" onClick={() => reintentar(p)}>{tp('Reintentar')}</button>
          <button type="button" onClick={() => soltar(p)}>{tp('Quitar')}</button></span></> : <span className="premium-suave">{tp('Subiendo…')}</span>}
    </p>)}
    {cuantas + pendientes.length < MAX_FOTOS && <div className="premium-atajos"><label>{tp('Agregar foto')}
      <input className="sr-only" type="file" multiple accept={TIPOS_FOTO.join(',')} aria-label={tp('Agregar foto de {{nombre}}', { nombre: articulo })} onChange={(e) => {
        const archivos = [...e.target.files].slice(0, MAX_FOTOS - cuantas - pendientes.length);
        e.target.value = '';
        subir(archivos);
      }} /></label></div>}
  </>;
}
