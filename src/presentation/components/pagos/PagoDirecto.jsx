import { AdjuntarComprobante, RevisarComprobante } from './Comprobante';
import { FichaCobro } from './DestinoPago';
import { responderReserva } from '@/infrastructure/services/chat.service';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { regionActiva } from '@/i18n';
import { diaCompleto } from '@/shared/busqueda';
import { cambiarPagoDirecto, cerrarPagoDirecto, verPagoDirecto } from '@/infrastructure/services/pago-directo.service';

export default function PagoDirecto({ reservaId, alCerrar, paso, accion }) {
  const { t } = useTranslation();
  const [pago, setPago] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const [metodo, setMetodo] = useState('');

  const [ahora, actualizarHora] = useState(Date.now);
  useEffect(() => {
    if (!pago || pago.estado_reserva !== 'Pendiente') return;
    const limite = [pago.cita_en, pago.vence_en].map(Date.parse).filter(ms => ms > ahora);
    if (!limite.length) return;
    const falta = Math.max(0, Math.min(...limite) - Date.now());
    const timer = setTimeout(() => actualizarHora(Date.now()), falta + 100);
    return () => clearTimeout(timer);
  }, [pago, ahora]);

  async function ejecutar(operacion) {
    setError('');
    setOcupado(true);
    try {
      const { pago: nuevo } = await operacion();
      actualizarHora(Date.now());
      setPago(nuevo);
      setMetodo(nuevo.metodo || '');
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  function aceptar(importe, comprobanteId) {
    ejecutar(async () => {
      const { reserva } = comprobanteId
        ? await responderReserva(reservaId, true, undefined, comprobanteId)
        : await responderReserva(reservaId, true, importe);
      alCerrar(reserva);
      return { pago };
    });
  }

  const cargar = () => ejecutar(() => verPagoDirecto(reservaId));
  const actuar = (accion, datos = {}) => ejecutar(() => cambiarPagoDirecto(reservaId, { accion, ...datos }));
  // si la otra persona hace algo con la ficha abierta, se vuelve a pedir
  const visto = useRef(paso);
  useEffect(() => {
    if (!paso || visto.current === paso) return;
    visto.current = paso;
    if (pago) cargar();
  });
  function enviar(evento, accion) {
    evento.preventDefault();
    const datos = Object.fromEntries(new FormData(evento.currentTarget));
    actuar(accion, { ...datos, mudado: datos.mudado === 'on' });
  }

  function cerrar(inasistencia) {
    if (!window.confirm(t(inasistencia ? 'directos.confirmarAusencia' : 'directos.confirmarCancelar'))) return;
    ejecutar(async () => {
      const { reserva } = await cerrarPagoDirecto(reservaId, inasistencia);
      alCerrar(reserva);
      return verPagoDirecto(reservaId);
    });
  }

  const dinero = valor => new Intl.NumberFormat(regionActiva(), {
    style: 'currency', currency: pago.moneda,
  }).format(valor);
  const fecha = valor => new Intl.DateTimeFormat(regionActiva(), {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima',
  }).format(new Date(valor));
  const partner = pago?.rol === 'partner';
  const aceptada = pago?.estado_reserva === 'Aceptada';
  const activa = aceptada && pago.version;
  const digital = ['yape','transferencia'].includes(pago?.metodo);
  const vencida = pago?.vencida_en || pago?.plazo_vencido || Date.parse(pago?.vence_en) <= ahora;
  const pendiente = pago?.estado_reserva === 'Pendiente' && !vencida;
  const efectivo = pago?.metodo === 'efectivo';
  const puedeRegistrar = activa && pago.metodo && (!efectivo ||
    (pago.cita_confirmada && Date.parse(pago.cita_en) <= ahora));
  const deuda = pago && (Number(pago.retorno_alquiler) > 0 || Number(pago.retorno_deposito) > 0);
  const tienePago = pago && (Number(pago.alquiler_recibido) > 0 || Number(pago.deposito_recibido) > 0 || pago.mudanza_en);
  const botones = 'chat-reserva-acciones';

  return <div className="space-y-2 border-t border-gray-200 pt-2">
    <div className={botones}><button type="button" className={accion && !pago ? 'chat-reserva-si' : 'chat-reserva-no'} disabled={ocupado} onClick={cargar}>
      {t(pago ? 'directos.actualizar' : accion || 'directos.verPago')}
    </button></div>
    {ocupado && <p role="status">{t('directos.cargando')}</p>}
    {error && <p role="alert">{error}</p>}
    {pago && <>
      <p>{t('directos.' + pago.tarifa)} · {dinero(pago.alquiler)}</p>
      <p>{t('directos.fechaMudanza')}: {diaCompleto(pago.inicio || pago.mudanza_solicitada, regionActiva())}</p>
      {pago.limite_reembolso && <p>{t('directos.finReembolso')} {fecha(pago.limite_reembolso)}</p>}
      {aceptada && !pago.version && <p>{t('directos.faltaAcuerdo')}</p>}
      {pago.version && <>
        <p>{t('directos.alquilerRecibido')} {dinero(pago.alquiler_recibido)} / {dinero(pago.alquiler)}</p>
        <p>{t('directos.depositoRecibido')} {dinero(pago.deposito_recibido)} / {dinero(pago.deposito)}</p>
        <p>{t(pago.mudanza_en ? 'directos.mudada' : 'directos.mudanzaPendiente')}</p>
      </>}
      {pago.metodo && <p>{t('directos.metodo')} {t('directos.' + pago.metodo)}</p>}
      {pago.cita_en && <p>{t(pago.cita_confirmada ? 'directos.citaConfirmada' : 'directos.citaPropuesta')} {fecha(pago.cita_en)}</p>}
      {pago.informado_en && !pago.primer_pago_en && <p>{t('directos.pagoInformado')}</p>}
      {vencida && <p role="status">{t(partner ? 'plazo.vencidaPartner' : 'plazo.vencida')}</p>}
      {pendiente && pago.vence_en && <p className="font-semibold">{t('plazo.hasta')} {fecha(pago.vence_en)} (Perú)</p>}
      {pendiente && efectivo && <p>{t('reservaModal.visita')}</p>}
      {digital && (pago.comprobante?.estado === 'aprobado' || (pendiente && (partner || pago.comprobante))) &&
        <RevisarComprobante key={pago.comprobante?.id} pago={pago} ocupado={ocupado}
          aprobar={id => aceptar(undefined, id)} rechazar={datos => actuar('rechazar_comprobante', datos)} />}
      {digital && pendiente && !partner && pago.comprobante?.estado !== 'pendiente' && <>
        <FichaCobro datos={pago.destino} metodo={pago.metodo} />
        <AdjuntarComprobante reservaId={reservaId} moneda={pago.moneda} alquiler={pago.alquiler} alEnviar={setPago} />
      </>}
      {pendiente && partner && !digital && (!efectivo
        ? <button type="button" className="chat-reserva-si" disabled={ocupado} onClick={() => aceptar()}>{t('chat.aceptar')}</button>
        : !pago.cita_confirmada
          ? <button type="button" className="chat-reserva-si" disabled={ocupado} onClick={() => actuar('cita')}>{t('directos.confirmarCita')}</button>
          : <form className="grid gap-2" onSubmit={e => {
              e.preventDefault();
              aceptar(new FormData(e.currentTarget).get('efectivo'));
            }}>
              <label>{t('directos.alquilerRecibido')} <input type="number" name="efectivo" step=".01" min=".01" max={pago.alquiler} required /></label>
              <button className="chat-reserva-si" disabled={ocupado || Date.parse(pago.cita_en) > ahora}>{t('reservaModal.recibir')}</button>
            </form>)}
      {aceptada && !pago.version && tienePago && <p>{t('directos.alquilerRecibido')} {dinero(pago.alquiler_recibido)}</p>}
      {activa && !partner && !tienePago && !pago.metodo && (
        <form className="grid gap-2" onSubmit={e => enviar(e, 'elegir')}>
          <label>{t('directos.metodo')} <select name="metodo" value={metodo} required onChange={e => setMetodo(e.target.value)}>
            <option value="">{t('directos.elegirMetodo')}</option>
            {['yape', 'transferencia'].map(m => <option key={m} value={m}>{t('directos.' + m)}</option>)}
          </select></label>
          <div className={botones}><button className="chat-reserva-si" disabled={ocupado}>{t('directos.guardarMetodo')}</button></div>
        </form>
      )}
      {activa && !partner && pago.metodo && !pago.informado_en && (!efectivo || pago.cita_confirmada) && (
        <div className={botones}><button type="button" className="chat-reserva-no" disabled={ocupado} onClick={() => actuar('informar')}>
          {t('directos.yaPague')}
        </button></div>
      )}
      {activa && partner && efectivo && !pago.cita_confirmada && (
        <div className={botones}><button type="button" className="chat-reserva-si" disabled={ocupado} onClick={() => actuar('cita')}>
          {t('directos.confirmarCita')}
        </button></div>
      )}
      {activa && !partner && pago.destino && <FichaCobro datos={pago.destino} metodo={pago.metodo} />}
      {activa && pago.metodo && !efectivo && !pago.destino && <p>{t('directos.coordinar')}</p>}
      {partner && puedeRegistrar && (
        <form className="grid gap-2" key={pago.alquiler_recibido + ':' + pago.deposito_recibido + ':' + pago.mudanza_en}
          onSubmit={e => enviar(e, 'confirmar')}>
          <label>{t('directos.alquilerRecibido')} <input name="alquiler" type="number" step=".01"
            min={pago.alquiler_recibido} max={pago.alquiler} defaultValue={pago.alquiler_recibido} required /></label>
          <label>{t('directos.depositoRecibido')} <input name="deposito" type="number" step=".01"
            min={pago.deposito_recibido} max={pago.deposito} defaultValue={pago.deposito_recibido} required /></label>
          {!pago.mudanza_en && <label><input name="mudado" type="checkbox" /> {t('directos.confirmarMudanza')}</label>}
          <div className={botones}><button className="chat-reserva-si" disabled={ocupado}>{t('directos.confirmarRecepcion')}</button></div>
        </form>
      )}
      {aceptada && <div className={botones}>
        <button type="button" className="chat-reserva-no" disabled={ocupado} onClick={() => cerrar(false)}>{t('directos.cancelar')}</button>
        {partner && pago.puede_registrar_inasistencia && <button type="button" className="chat-reserva-no" disabled={ocupado}
          onClick={() => cerrar(true)}>{t('directos.noSePresento')}</button>}
      </div>}
      {pago.estado_reserva === 'Cancelada' && !vencida && <>
        <p>{t('directos.alquilerRetenido')} {dinero(Number(pago.alquiler_recibido) - Number(pago.retorno_alquiler))}</p>
        {deuda && <>
          <p>{t(pago.devolucion_en ? 'directos.devolucionRegistrada' : 'directos.devolucionPendiente')}{' '}
            {dinero(Number(pago.retorno_alquiler) + Number(pago.retorno_deposito))}</p>
          {partner && !pago.devolucion_en && <div className={botones}>
            <button type="button" className="chat-reserva-no" disabled={ocupado} onClick={() => actuar('devolucion')}>
              {t('directos.registrarDevolucion')}
            </button>
          </div>}
        </>}
      </>}
    </>}
  </div>;
}
