import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { regionActiva } from '@/i18n';
import { comisionesDirectas } from '@/infrastructure/services/pago-directo.service';

export default function ComisionesDirectas() {
  const { t } = useTranslation();
  const [meses, setMeses] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  async function consultar() {
    setOcupado(true);
    setError('');
    try {
      setMeses((await comisionesDirectas()).meses);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }
  return <section aria-label={t('directos.comisiones')} className="my-4 space-y-2">
    <button type="button" className="underline" onClick={consultar} disabled={ocupado}>{t('directos.comisiones')}</button>
    {error && <p role="alert">{error}</p>}
    {meses && (meses.length ? <ul>
      {meses.map(f => <li key={f.mes + f.moneda}>
        {f.mes} · {f.reservas} {t('directos.reservas')} · {new Intl.NumberFormat(regionActiva(), {
          style: 'currency', currency: f.moneda,
        }).format(f.comision)}
      </li>)}
    </ul> : <p>{t('directos.sinComisiones')}</p>)}
  </section>;
}
