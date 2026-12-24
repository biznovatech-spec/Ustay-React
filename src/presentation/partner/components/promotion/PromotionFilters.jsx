import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { useEffect, useState } from 'react';
import { FiEye, FiRotateCcw } from 'react-icons/fi';
import { getPartnerRoomFilters } from '@/infrastructure/services/property.service';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';
import '../../ims.css';
import { tp } from '@/i18n/panel';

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
    ['propiedad', tp('Propiedad'), listas?.propiedades],
    ['piso', tp('Piso'), listas?.pisos],
    ['numero', tp('Cuartos'), listas?.numeros],
    ['promocion', tp('Promoción'), ['Activa', 'Inactiva', 'Finalizada']],
  ];
  return <>
    <form className="ims-filtros" onReset={() => aplicar({})}
      onSubmit={e => {
        e.preventDefault();
        aplicar(Object.fromEntries([...new FormData(e.currentTarget)].filter(([, v]) => v)));
      }}>
      {campos.map(([nombre, etiqueta, opciones]) => <label key={nombre}>
        {etiqueta}
        <SelectUI name={nombre} aria-label={etiqueta} >
          <option value="">{tp('Seleccione')}</option>
          {opciones?.map(v => <option key={v} value={v}>{nombre === 'promocion' ? tp(v) : v}</option>)}
        </SelectUI>
      </label>)}
      <div className="ims-filtros-botones">
        <button data-variant="outline" className="ui-button flex-1"><FiEye />{tp('Filtrar')}</button>
        <button type="reset" data-variant="outline" data-size="icon" className="ui-button" aria-label={tp('Limpiar filtros')} title={tp('Limpiar filtros')}><FiRotateCcw /></button>
      </div>
    </form>
    {!listas && <button className="mb-4 underline" onClick={() => repetir(i => i + 1)}>{tp('Reintentar carga de filtros')}</button>}
  </>;
}
