import { useTranslation } from 'react-i18next';

export default function EnlaceParaCopiar({ enlace, onCerrar }) {
  const { t } = useTranslation();
  if (!enlace) return null;
  return <div className="my-3 space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-sm">
    <p role="status">{t('enlace.bloqueado')}</p>
    <input aria-label={t('enlace.nombre')} className="w-full rounded-lg border px-2 py-1"
      value={enlace} readOnly onFocus={e => e.currentTarget.select()} />
    <button type="button" className="underline" onClick={onCerrar}>{t('enlace.cerrar')}</button>
  </div>;
}
