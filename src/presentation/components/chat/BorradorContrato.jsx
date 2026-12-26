import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { abrirBorradorContrato } from '@/infrastructure/services/chat.service';
import { regionActiva } from '@/i18n';
import CondicionesContrato from './CondicionesContrato';

export default function BorradorContrato({ reservaId, pagoDirecto, paso, accion }) {
  const { t } = useTranslation();
  const id = useId();
  const [borrador, setBorrador] = useState(null);
  const [abierto, setAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);

  async function alternar() {
    if (abierto) {
      setAbierto(false);
      return;
    }
    await cargar();
  }

  async function cargar() {
    setCargando(true);
    setError(false);
    try {
      const respuesta = await abrirBorradorContrato(reservaId);
      setBorrador(respuesta.borrador);
      setAbierto(true);
    } catch {
      setError(true);
    } finally {
      setCargando(false);
    }
  }

  // si la otra persona responde con el borrador abierto, se vuelve a pedir
  const visto = useRef(paso);
  useEffect(() => {
    if (!paso || visto.current === paso) return;
    visto.current = paso;
    if (abierto) cargar();
  });

  const datos = borrador?.datos;
  const precio = datos?.precio == null ? null : new Intl.NumberFormat(regionActiva(), {
    style: 'currency',
    currency: datos.moneda,
  }).format(datos.precio);
  const fecha = datos?.aceptada_en && new Intl.DateTimeFormat(regionActiva(), {
    dateStyle: 'medium',
    timeZone: 'America/Lima',
  }).format(new Date(datos.aceptada_en));
  const campos = datos && [
    ['reserva', borrador.reserva_id],
    ['fecha', fecha],
    ['estudiante', datos.estudiante],
    ['partner', datos.partner],
    ['cuarto', [datos.cuarto, datos.numero].filter(Boolean).join(' · ')],
    ['propiedad', datos.propiedad],
    ['direccion', datos.direccion],
    ['precio', precio],
    ['periodo', datos.periodo],
  ];

  return (
    <>
      <div className="chat-reserva-acciones">
        <button type="button" className={accion && !abierto ? 'chat-reserva-si' : 'chat-reserva-no'} disabled={cargando}
          aria-expanded={abierto} aria-controls={id} onClick={alternar}>
          {t(abierto ? 'contrato.cerrar' : accion || 'contrato.abrir')}
        </button>
      </div>
      {cargando && <p role="status">{t('contrato.cargando')}</p>}
      {error && <p role="alert">{t('contrato.error')}</p>}
      <section id={id} hidden={!abierto} aria-label={t('contrato.titulo')} className="mt-2 space-y-2">
        <h4 className="font-semibold">{t('contrato.titulo')}</h4>
        {campos && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 break-words">
            {campos.map(([clave, valor]) => (
              <div key={clave} className="contents">
                <dt className="font-medium">{t('contrato.' + clave)}</dt>
                <dd className="min-w-0">{valor || t('contrato.sinDato')}</dd>
              </div>
            ))}
          </dl>
        )}
        {borrador?.rol ? (
          <CondicionesContrato
            key={borrador.propuesta?.version + ':' + borrador.propuesta?.estado}
            borrador={borrador} pagoDirecto={pagoDirecto}
            recargar={cargar}
            cargando={cargando}
            actualizar={(propuesta) => setBorrador((actual) => ({ ...actual, propuesta }))}
          />
        ) : <p>{t('contrato.pendientes')}</p>}
      </section>
    </>
  );
}
