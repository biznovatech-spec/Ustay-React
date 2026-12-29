import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { consultarAcuerdo, descargarAcuerdo } from '@/infrastructure/services/chat.service';
import { regionActiva } from '@/i18n';
import { diaCompleto } from '@/shared/busqueda';
import OrdenPagoPrueba from '@/presentation/components/pagos/OrdenPagoPrueba';

export default function AcuerdoConfirmado({ reservaId, pagoDirecto }) {
  const { t } = useTranslation();
  const id = useId();
  const [acuerdo, setAcuerdo] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState(false);

  async function ejecutar(accion) {
    setOcupado(true);
    setError(false);
    try {
      await accion();
    } catch {
      setError(true);
    } finally {
      setOcupado(false);
    }
  }

  function consultar() {
    if (acuerdo) {
      setAcuerdo(null);
      return;
    }
    return ejecutar(async () => {
      const respuesta = await consultarAcuerdo(reservaId);
      setAcuerdo(respuesta.acuerdo);
    });
  }

  function descargar() {
    return ejecutar(async () => {
      const archivo = await descargarAcuerdo(reservaId);
      const url = URL.createObjectURL(archivo);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = 'viveaca-reserva-' + reservaId + '-v' + acuerdo.version + '.txt';
      document.body.append(enlace);
      try {
        enlace.click();
      } finally {
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    });
  }

  const fecha = (valor) => valor && new Intl.DateTimeFormat(regionActiva(), {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima',
  }).format(new Date(valor));

  const dinero = (valor) => valor == null ? null : new Intl.NumberFormat(regionActiva(), {
    style: 'currency', currency: acuerdo.datos.moneda,
  }).format(valor);

  const campos = acuerdo && [
    ['reserva', acuerdo.reserva_id],
    ['fechaPropuesta', fecha(acuerdo.propuesta_en)],
    ['autorPropuesta', acuerdo.datos.partner],
    ['fechaConfirmacion', fecha(acuerdo.confirmada_en)],
    ['autorConfirmacion', acuerdo.datos.estudiante],
    ['cuarto', [acuerdo.datos.cuarto, acuerdo.datos.numero].filter(Boolean).join(' · ')],
    ['direccion', acuerdo.datos.direccion],
    ['inicio', diaCompleto(acuerdo.inicio, regionActiva())],
    ['fin', diaCompleto(acuerdo.fin, regionActiva())],
    ['precio', dinero(acuerdo.datos.precio)],
    ['periodo', acuerdo.datos.periodo],
    ['deposito', dinero(acuerdo.deposito)],
  ];

  return (
    <div className="space-y-2">
      <div className="chat-reserva-acciones">
        <button type="button" className="chat-reserva-no" disabled={ocupado}
          aria-expanded={Boolean(acuerdo)} aria-controls={id} onClick={consultar}>
          {t(acuerdo ? 'contrato.ocultarAcuerdo' : 'contrato.verAcuerdo')}
        </button>
      </div>
      {ocupado && <p role="status">{t('contrato.cargandoAcuerdo')}</p>}
      {error && <p role="alert">{t('contrato.errorAcuerdo')}</p>}
      <section id={id} hidden={!acuerdo} className="space-y-2" aria-label={t('contrato.acuerdo')}>
        {acuerdo && (
          <>
            <h5 className="font-semibold">{t('contrato.acuerdo')} · {t('contrato.version', { version: acuerdo.version })}</h5>
            {acuerdo.estado_reserva === 'Cancelada' && <p>{t('contrato.acuerdoHistorico')}</p>}
            <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 break-words">
              {campos.map(([clave, valor]) => (
                <div key={clave} className="contents">
                  <dt className="font-medium">{t('contrato.' + clave)}</dt>
                  <dd className="min-w-0">{valor ?? t('contrato.sinRegistro')}</dd>
                </div>
              ))}
            </dl>
            <p className="whitespace-pre-wrap break-words">{acuerdo.condiciones}</p>
            <div className="chat-reserva-acciones">
              <button type="button" className="chat-reserva-no" disabled={ocupado} onClick={descargar}>
                {t('contrato.descargarAcuerdo')}
              </button>
            </div>
            {!pagoDirecto && <OrdenPagoPrueba reservaId={reservaId} />}
          </>
        )}
      </section>
    </div>
  );
}
