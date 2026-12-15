import { useEffect, useState } from 'react';
import { FiEye, FiRotateCcw } from 'react-icons/fi';
import { getPartnerRoomFilters } from '@/infrastructure/services/property.service';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';

export function PromotionFilters({ aplicar }) {
  const usuarioId = useUsuarioId();
  const [listas, guardar] = useState({});
  const [intento, repetir] = useState(0);
  useEffect(() => {
    if (!usuarioId) return undefined;
    let vigente = true;
    getPartnerRoomFilters(usuarioId)
      .then(datos => { if (vigente) guardar(datos); })
      .catch(() => { if (vigente) guardar(null); });
    return () => { vigente = false; };
  }, [intento, usuarioId]);
  const campos = [
    ['propiedad', 'Propiedad', listas?.propiedades],
    ['piso', 'Piso', listas?.pisos],
    ['numero', 'Cuartos', listas?.numeros],
    ['promocion', 'Promoción', ['Activa', 'Inactiva', 'Finalizada']],
  ];
  return <>
    <form className="grid grid-cols-2 items-end gap-3 py-5 text-sm sm:gap-4 md:grid-cols-5" onReset={() => aplicar({})}
      onSubmit={e => {
        e.preventDefault();
        aplicar(Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v)));
      }}>
      {campos.map(([nombre, etiqueta, opciones]) => <label key={nombre} className="min-w-0 text-center font-medium text-gray-700">
        {etiqueta}
        <select name={nombre} aria-label={etiqueta} className="mt-2 block h-10 w-full rounded-md border border-slate-400 bg-white px-3 text-left focus:outline-primary">
          <option value="">Seleccione</option>
          {opciones?.map(v => <option key={v} value={v}>{v}</option>)}
        </select>
      </label>)}
      <div className="col-span-2 flex gap-1 md:col-span-1">
        <button className="flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-slate-500 bg-slate-50 font-semibold hover:bg-secondary hover:text-white"><FiEye />Filtrar</button>
        <button type="reset" className="rounded-md px-2 hover:bg-gray-100" aria-label="Limpiar filtros" title="Limpiar filtros"><FiRotateCcw /></button>
      </div>
    </form>
    {!listas && <button className="mb-4 underline" onClick={() => repetir(i => i + 1)}>Reintentar carga de filtros</button>}
  </>;
}
