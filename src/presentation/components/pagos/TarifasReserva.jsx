import DestinoPago from './DestinoPago';
import MetodoReserva from '@/presentation/components/pagos/MetodoReserva';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { regionActiva } from '@/i18n';
import { tarifasDirectas } from '@/infrastructure/services/pago-directo.service';

export default function TarifasReserva({ cuartoId, reservar }) {
  const { t } = useTranslation();
  const [tarifas, setTarifas] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [metodo, setMetodo] = useState('');
  const [cita, setCita] = useState('');
  const [mudanza, fechar] = useState('');
  const [error, setError] = useState('');
  async function abrir() {
    setOcupado(true);
    setError('');
    try {
      const respuesta = await tarifasDirectas(cuartoId);
      if (!respuesta.tarifas) throw new Error(t('chat.noDisponible'));
      setTarifas(respuesta.tarifas);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  async function enviar(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const tarifa = datos.get('tarifa');
    setOcupado(true);
    try {
      await reservar({ tarifa, mudanza, metodo, ...(metodo === 'efectivo' ? { cita } : {}), precio: tarifas[tarifa],
        moneda: tarifas.moneda, dias_reembolso: tarifas.dias_reembolso });
    } finally {
      setOcupado(false);
    }
  }

  const dinero = valor => new Intl.NumberFormat(regionActiva(), {
    style: 'currency', currency: tarifas.moneda,
  }).format(valor);

  return <div className="px-4 py-2 space-y-2">
    {error && <p role="alert">{error}</p>}
    {!tarifas ? <button type="button" className="chat-reservar" onClick={abrir} disabled={ocupado}>
      {t('directos.elegirTarifa')}
    </button> : <form onSubmit={enviar} className="space-y-2">
      <fieldset className="grid gap-1">
        <legend>{t('directos.tarifas')}</legend>
        {['reembolsable', 'no_reembolsable'].map(tipo =>
          <label key={tipo}><input name="tarifa" type="radio" value={tipo} required />{' '}
            {t('directos.' + tipo)} · {dinero(tarifas[tipo])}
          </label>
        )}
      </fieldset>
      <p>{t('directos.plazoTarifa', { dias: tarifas.dias_reembolso })}</p>
      <label className="grid gap-1">{t('directos.fechaMudanza')}<input name="mudanza" type="date" value={mudanza} onChange={e => fechar(e.target.value)} required /></label>
      <MetodoReserva metodo={metodo} elegir={setMetodo} cita={cita} agendar={setCita} mudanza={mudanza} />
      {metodo && metodo !== 'efectivo' && <DestinoPago key={metodo} cuartoId={cuartoId} metodo={metodo} />}
      <div className="chat-reserva-acciones">
        <button className="chat-reserva-si" disabled={ocupado}>{t('chat.reservar')}</button>
        <button type="button" className="chat-reserva-no" onClick={abrir} disabled={ocupado}>{t('directos.actualizar')}</button>
      </div>
    </form>}
  </div>;
}
