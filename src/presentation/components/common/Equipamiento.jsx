import { useTranslation } from 'react-i18next';
import { EQUIPAMIENTO, listarEquipamiento } from '@/shared/equipamiento';

export function SelectorEquipamiento({ valores, onChange }) {
  const { t } = useTranslation();
  return <fieldset className="my-4 space-y-3">
    <legend className="font-semibold">{t('equipo.titulo')}</legend>
    <div className="grid gap-3 sm:grid-cols-3">{EQUIPAMIENTO.map(clave =>
      <label key={clave} className="grid gap-1">{t('equipo.nombres.' + clave)}
        <input className="rounded-lg border px-3 py-2" type="number" min="0" max="99"
          value={valores?.[clave] ?? 0}
          onChange={e => onChange({ ...valores, [clave]: Number(e.target.value) })} />
      </label>
    )}</div>
  </fieldset>;
}

export function EquipamientoPublico({ valores }) {
  const { t } = useTranslation();
  const items = listarEquipamiento(valores);
  if (!items.length) return null;
  return <section className="mb-3 rounded-lg bg-white p-6">
    <h2 className="mb-3 font-semibold">{t('equipo.titulo')}</h2>
    <ul className="flex flex-wrap gap-2">{items.map(item => <li key={item} className="rounded-lg bg-gray-100 px-3 py-1">{item}</li>)}</ul>
  </section>;
}
