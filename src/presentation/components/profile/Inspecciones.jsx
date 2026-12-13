import { useEffect, useState } from 'react';
import { pendientes, resolver } from '@/infrastructure/services/property.service';

function Solicitud({ propiedad: p, alResolver }) {
  const [nota, setNota] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function responder(resultado) {
    if (resultado === 'Rechazado' && !nota.trim()) {
      setError('Indica qué debe corregir el propietario.');
      return;
    }
    if (!window.confirm((resultado === 'Aprobado' ? '¿Aprobar' : '¿Rechazar') + ' la propiedad ' + p.propiedad_id + '?')) return;
    setOcupado(true);
    try {
      await resolver(p.propiedad_id, resultado, nota.trim());
      alResolver(p.propiedad_id, resultado);
    } catch (e) {
      setError(e.message);
      setOcupado(false);
    }
  }
  return (
    <article className="space-y-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold">Propiedad {p.propiedad_id} · {p.direccion}</h2>
      <p className="text-sm text-gray-600">{[p.zona, p.referencia, p.n_pisos && p.n_pisos + ' pisos'].filter(Boolean).join(' · ')}</p>
      <p>{p.descripcion}</p>
      <div className="grid grid-cols-3 gap-2">
        {[p.foto, p.foto_2, p.foto_3].filter(Boolean).map((foto, i) => (
          <a key={i} href={foto} target="_blank" rel="noreferrer">
            <img className="aspect-video w-full rounded object-cover" src={foto} alt={'Vista ' + (i + 1)} />
          </a>
        ))}
      </div>
      <label className="block text-sm">Observaciones (obligatorias para rechazar)
        <textarea className="mt-2 w-full rounded border border-gray-300 p-3" maxLength={500} value={nota} onChange={e => setNota(e.target.value)} />
      </label>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <div className="flex justify-end gap-3">
        <button disabled={ocupado} onClick={() => responder('Rechazado')} className="rounded border border-red-700 px-4 py-2 text-red-700">Rechazar</button>
        <button disabled={ocupado} onClick={() => responder('Aprobado')} className="rounded bg-gray-900 px-4 py-2 text-white">Aprobar</button>
      </div>
    </article>
  );
}

export default function Inspecciones() {
  const [lista, setLista] = useState(null);
  const [aviso, setAviso] = useState('');
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let vigente = true;
    pendientes().then(({ propiedades }) => {
      if (vigente) setLista(propiedades);
    }).catch(e => { if (vigente) setAviso(e.message); });
    return () => { vigente = false; };
  }, [version]);

  function completar(id, resultado) {
    setLista(actual => actual.filter(p => p.propiedad_id !== id));
    setAviso('Propiedad ' + id + ' · ' + resultado);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Verificación de propiedades</h1>
        <button className="rounded border px-3 py-2 text-sm" onClick={() => { setLista(null); setAviso(''); setVersion(v => v + 1); }}>Actualizar</button>
      </div>
      <p role="status">{aviso || (lista === null ? 'Cargando solicitudes…' : '')}</p>
      {lista?.length === 0 && <p>No hay solicitudes pendientes.</p>}
      {lista?.map(p => <Solicitud key={p.propiedad_id} propiedad={p} alResolver={completar} />)}
    </section>
  );
}
