import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { regionActiva } from '@/i18n';
import { diaCompleto } from '@/shared/busqueda';
import { proponerCondiciones, responderCondiciones } from '@/infrastructure/services/chat.service';

import AcuerdoConfirmado from './AcuerdoConfirmado';

const campo = 'grid gap-1';
const entrada = 'w-full rounded-lg border border-gray-300 p-2';
const boton = 'chat-reserva-no';

export default function CondicionesContrato({ borrador, actualizar, recargar, cargando, pagoDirecto }) {
  const { t } = useTranslation();
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(false);
  const { propuesta, rol } = borrador;
  const moneda = borrador.datos.moneda;
  const version = propuesta?.version ?? 0;
  const esPartner = rol === 'partner';
  const disabled = cargando || ocupado;

  async function guardar(operacion) {
    setOcupado(true);
    setError(false);
    try {
      const respuesta = await operacion();
      actualizar(respuesta.propuesta);
    } catch {
      setError(true);
    } finally {
      setOcupado(false);
    }
  }

  function proponer(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    return guardar(() => proponerCondiciones(borrador.reserva_id, {
      version, inicio: datos.get('inicio'), fin: datos.get('fin'),
      deposito: datos.get('deposito'), condiciones: datos.get('condiciones'),
    }));
  }

  function pedirCambios(evento) {
    evento.preventDefault();
    const comentario = new FormData(evento.currentTarget).get('comentario');
    return guardar(() => responderCondiciones(borrador.reserva_id, {
      version, accion: 'pedir_cambios', comentario,
    }));
  }

  function confirmar() {
    return guardar(() => responderCondiciones(borrador.reserva_id, {
      version, accion: 'confirmar', comentario: '',
    }));
  }

  function refrescar() {
    setError(false);
    return recargar();
  }

  return (
    <div className="space-y-2 border-t border-gray-200 pt-2">
      <div className="chat-reserva-acciones">
        <button type="button" className={boton} disabled={disabled} onClick={refrescar}>{t('contrato.actualizar')}</button>
      </div>
      {propuesta ? (
        <div className="space-y-1">
          <p role="status" className="font-semibold">
            {t('contrato.version', { version })} · {t('contrato.estado.' + propuesta.estado)}
          </p>
          <p>{t('contrato.inicio')}: {diaCompleto(propuesta.inicio, regionActiva())}</p>
          <p>{t('contrato.fin')}: {diaCompleto(propuesta.fin, regionActiva())}</p>
          <p>{t('contrato.deposito')} {new Intl.NumberFormat(regionActiva(), {
            style: 'currency', currency: moneda,
          }).format(propuesta.deposito)}</p>
          <p className="whitespace-pre-wrap break-words">{propuesta.condiciones}</p>
          {propuesta.comentario && (
            <p className="whitespace-pre-wrap break-words">{t('contrato.cambios')} {propuesta.comentario}</p>
          )}
        </div>
      ) : <p>{t('contrato.sinPropuesta')}</p>}
      {error && <p role="alert">{t('contrato.errorPropuesta')}</p>}

      {esPartner && propuesta?.estado !== 'confirmada' && (
        <form className="space-y-2" onSubmit={proponer}>
          <label className={campo}>{t('contrato.inicio')}
            <input className={entrada} name="inicio" type="date" defaultValue={propuesta?.inicio || borrador.datos.mudanza_solicitada} required />
          </label>
          <label className={campo}>{t('contrato.fin')}
            <input className={entrada} name="fin" type="date" defaultValue={propuesta?.fin} required />
          </label>
          <label className={campo}>{t('contrato.deposito')} ({moneda})
            <input className={entrada} name="deposito" type="number" min="0" max="99999999.99" step="0.01"
              defaultValue={propuesta?.deposito ?? '0'} required />
          </label>
          <label className={campo}>{t('contrato.condiciones')}
            <textarea className={entrada} name="condiciones" maxLength={3000} rows={3}
              defaultValue={propuesta?.condiciones} required />
          </label>
          <div className="chat-reserva-acciones">
            <button className="chat-reserva-si" disabled={disabled}>{t('contrato.enviarPropuesta')}</button>
          </div>
        </form>
      )}

      {!esPartner && propuesta?.estado === 'pendiente' && (
        <form className="space-y-2" onSubmit={pedirCambios}>
          <label className={campo}>{t('contrato.comentario')}
            <textarea className={entrada} name="comentario" maxLength={500} rows={2} required />
          </label>
          <div className="chat-reserva-acciones">
            <button className={boton} type="submit" disabled={disabled}>{t('contrato.pedirCambios')}</button>
            <button className="chat-reserva-si" type="button" onClick={confirmar} disabled={disabled}>
              {t('contrato.confirmar')}
            </button>
          </div>
        </form>
      )}
      {propuesta?.estado === 'confirmada' && <AcuerdoConfirmado reservaId={borrador.reserva_id} pagoDirecto={pagoDirecto} />}
      <p>{t('contrato.sinFirma')}</p>
    </div>
  );
}
