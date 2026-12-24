import { useTranslation } from 'react-i18next';

export default function MetodoReserva({ metodo, elegir, cita, agendar, mudanza }) {
  const { t } = useTranslation();
  const ahora = Date.now();
  const lima = ms => new Date(ms - 5 * 3600000).toISOString().slice(0, 16);
  const limite = lima(ahora + 7 * 86400000);
  return <fieldset className="grid gap-3">
    <legend className="sr-only">{t('directos.metodo')}</legend>
    {['yape', 'transferencia', 'efectivo'].map(tipo =>
      <label key={tipo} className={'flex items-center gap-3 cursor-pointer rounded-xl border p-3 ' +
        (metodo === tipo ? 'border-stone-900 bg-stone-50' : 'border-stone-200')}>
        <input type="radio" name="metodo" value={tipo} required checked={metodo === tipo}
          onChange={() => elegir(tipo)} className="accent-stone-900" />
        {t('directos.' + tipo)}
      </label>)}
    {metodo === 'efectivo' && <>
      <p className="text-sm">{t('reservaModal.visita')}</p>
      <label className="grid gap-1">{t('directos.citaPeru')}
        <input type="datetime-local" required name="cita" value={cita} onChange={e => agendar(e.target.value)}
          min={lima(ahora + 60000)} max={mudanza && mudanza < limite.slice(0,10) ? mudanza+'T23:59' : limite}
          className="min-w-0 w-full rounded-xl border p-2" />
      </label>
    </>}
  </fieldset>;
}
