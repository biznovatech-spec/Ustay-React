import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { regionActiva } from '@/i18n';
import { consultarOrdenPrueba, generarOrdenPrueba } from '@/infrastructure/services/pago-prueba.service';

export default function OrdenPagoPrueba({ reservaId }) {
  const { t } = useTranslation();
  const id = useId();
  const [vista, setVista] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const orden = vista?.orden;

  async function ejecutar(accion) {
    setCargando(true);
    setError(false);
    try {
      await accion();
    } catch {
      setError(true);
    } finally {
      setCargando(false);
    }
  }

  function consultar() {
    return ejecutar(async () => setVista(await consultarOrdenPrueba(reservaId)));
  }

  function generar() {
    return ejecutar(async () => {
      const datos = await generarOrdenPrueba(reservaId);
      setVista((actual) => ({ ...actual, orden: datos.orden }));
    });
  }

  const dinero = (valor) => new Intl.NumberFormat(regionActiva(), {
    style: 'currency', currency: orden.moneda,
  }).format(valor);

  return (
    <div className="space-y-2 border-t border-gray-200 pt-2">
      <div className="chat-reserva-acciones">
        <button type="button" className="chat-reserva-no" disabled={cargando}
          aria-expanded={Boolean(vista)} aria-controls={id} onClick={consultar}>
          {t(vista ? 'pagoPrueba.actualizar' : 'pagoPrueba.ver')}
        </button>
      </div>
      {cargando && <p role="status">{t('pagoPrueba.cargando')}</p>}
      {error && <p role="alert">{t('pagoPrueba.error')}</p>}
      <section id={id} hidden={!vista} className="space-y-2" aria-label={t('pagoPrueba.titulo')}>
        {vista && (
          <>
            <h5 className="font-semibold">{t('pagoPrueba.titulo')}</h5>
            <p>{t('pagoPrueba.simulacion')}</p>
            {vista.estado_reserva === 'Cancelada' && <p>{t('pagoPrueba.cancelada')}</p>}
            {orden ? (
              <>
                <p>{t('pagoPrueba.referencia', { numero: orden.orden_id, version: orden.version })}</p>
                {orden.periodo && <p>{t('pagoPrueba.periodo', { periodo: orden.periodo })}</p>}
                <dl className="grid grid-cols-[1fr_auto] gap-x-2 gap-y-1">
                  {['alquiler', 'deposito', 'comision', 'total', 'importe_partner'].map((campo) => (
                    <div key={campo} className={'contents' + (campo === 'total' ? ' font-semibold' : '')}>
                      <dt>{t('pagoPrueba.' + campo)}</dt>
                      <dd>{dinero(orden[campo])}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : vista.puede_generar ? (
              <div className="chat-reserva-acciones">
                <button type="button" className="chat-reserva-si" disabled={cargando} onClick={generar}>
                  {t('pagoPrueba.generar')}
                </button>
              </div>
            ) : <p>{t('pagoPrueba.sinOrden')}</p>}
          </>
        )}
      </section>
    </div>
  );
}
