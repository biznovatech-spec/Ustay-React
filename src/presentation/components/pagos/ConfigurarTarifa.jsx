import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { leerTarifaDirecta, guardarTarifaDirecta } from '@/infrastructure/services/pago-directo.service';

export function ConfigurarTarifa({ cuartoId }) {
  const { t } = useTranslation();
  const [tarifa, setTarifa] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState('');
  async function abrir() {
    setOcupado(true);
    setAviso('');
    try {
      const r = await leerTarifaDirecta(cuartoId);
      setTarifa(r.tarifa || { descuento: 10, dias_reembolso: 0 });
    } catch (e) {
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  }
  async function guardar(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    setOcupado(true);
    try {
      const r = await guardarTarifaDirecta(cuartoId, {
        descuento: Number(datos.get('descuento')), dias_reembolso: Number(datos.get('dias')),
      });
      setTarifa(r.tarifa);
      setAviso(t('directos.tarifaGuardada'));
    } catch (e) {
      setAviso(e.message);
    } finally {
      setOcupado(false);
    }
  }
  return <div className="grid gap-2">
    {!tarifa ? <button type="button" className="underline text-left" disabled={ocupado} onClick={abrir}>
      {t('directos.configurar')}
    </button> : <form className="grid gap-2" onSubmit={guardar}>
      <label>{t('directos.descuento')} <input type="number" min="1" max="99" name="descuento"
        defaultValue={tarifa.descuento} required /></label>
      <label>{t('directos.diasReembolso')} <input type="number" min="0" max="30" name="dias"
        defaultValue={tarifa.dias_reembolso} required /></label>
      <button className="underline text-left" disabled={ocupado}>{t('directos.guardarTarifas')}</button>
    </form>}
    {aviso && <p role="status">{aviso}</p>}
  </div>;
}
