import { AdjuntarComprobante } from '@/presentation/components/pagos/Comprobante';
import DestinoPago from '@/presentation/components/pagos/DestinoPago';
import MetodoReserva from '@/presentation/components/pagos/MetodoReserva';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { FiX, FiCheckCircle } from 'react-icons/fi';
import { fotoPublica, primeraFoto } from '@/shared/fotos';
import { traducirPeriodo } from '@/shared/catalogo';
import { regionActiva } from '@/i18n';
import { tarifasDirectas } from '@/infrastructure/services/pago-directo.service';
import { abrirConversacion, pedirReserva } from '@/infrastructure/services/chat.service';

export default function ReservaModal({ cuarto, cerrar }) {
  const { t } = useTranslation();
  const texto = clave => t('reservaModal.' + clave);
  const dialogo = useRef(null);
  const [tarifas, cargar] = useState(undefined);
  const [tarifa, elegir] = useState('reembolsable');
  const [mudanza, fechar] = useState('');
  const [metodo, setMetodo] = useState('');
  const [cita, setCita] = useState('');
  const [reservaId, guardarId] = useState(null);
  const [paso, avanzar] = useState(0);
  const [error, avisar] = useState('');
  const [enviando, esperar] = useState(false);

  useEffect(() => {
    const nodo = dialogo.current;
    nodo.showModal();
    const anterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    let activo = true;
    tarifasDirectas(cuarto.cuarto_id).then(res => {
      if (activo) cargar(res.tarifas);
    }).catch(e => { if (activo) avisar(e.message); });
    return () => {
      activo = false;
      nodo.close();
      document.body.style.overflow = anterior;
    };
  }, [cuarto.cuarto_id]);

  const dinero = new Intl.NumberFormat(regionActiva(), {
    style: 'currency', currency: tarifas?.moneda || cuarto.moneda || 'PEN',
  });
  const importe = tarifas ? tarifas[tarifa] : cuarto.precio;
  const pasos = tarifas ? [texto('elegir'), t('directos.fechaMudanza'), t('directos.metodo'), texto('revisar')] : [texto('revisar')];
  const revision = paso === pasos.length - 1;
  const listo = paso === pasos.length;
  const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Lima' });
  const politica = tipo => tipo === 'reembolsable'
    ? t('directos.plazoTarifa', { dias: tarifas.dias_reembolso }) : texto('fijo');
  const boton = 'rounded-xl bg-stone-900 px-5 py-3 font-semibold text-white disabled:opacity-50';

  async function continuar(evento) {
    evento.preventDefault();
    if (enviando) return;
    if (!revision) return avanzar(paso + 1);
    esperar(true);
    avisar('');
    try {
      const { conversacion } = await abrirConversacion(cuarto.cuarto_id);
      const resultado = await pedirReserva(conversacion.conversacion_id, tarifas ? {
        tarifa, metodo, ...(metodo === 'efectivo' ? { cita } : {}), precio: importe, mudanza, moneda: tarifas.moneda, dias_reembolso: tarifas.dias_reembolso,
      } : undefined);
      guardarId(resultado.reserva?.reserva_id);
      avanzar(pasos.length);
    } catch (e) {
      avisar(e.message);
    } finally {
      esperar(false);
    }
  }

  return createPortal(
    <dialog ref={dialogo} aria-labelledby="reserva-titulo" onCancel={e => {
      e.preventDefault();
      if (!enviando) cerrar();
    }} className="m-auto w-[94vw] max-w-4xl max-h-[90dvh] rounded-3xl bg-white text-stone-900 shadow-2xl backdrop:bg-black/50">
      <header className="flex items-center justify-between gap-3 px-5 pt-5 md:px-8 md:pt-8">
        <h2 id="reserva-titulo" className="text-2xl font-bold">{texto(listo ? 'enviado' : 'titulo')}</h2>
        <button type="button" disabled={enviando} onClick={cerrar} aria-label={texto('cerrar')} className="rounded-full bg-stone-100 p-3"><FiX /></button>
      </header>
      <div className="grid gap-5 p-5 md:grid-cols-[1.25fr_1fr] md:p-8">
        <div className="space-y-3">
          {error && <p role="alert" className="text-red-700">{error}</p>}
          {tarifas === undefined ? !error && <p role="status">{t('directos.cargando')}</p> :
            listo ? <div role="status" className="space-y-4">
              <FiCheckCircle className="text-emerald-700" size={32} />
              <p>{texto('espera')}</p>
              {reservaId && tarifas && metodo !== 'efectivo' &&
                <AdjuntarComprobante reservaId={reservaId} alquiler={importe} moneda={tarifas.moneda} />}
              <button className={boton} onClick={cerrar}>{texto('cerrar')}</button>
            </div> :
            pasos.map((titulo, i) => <section key={i} className={'rounded-2xl border border-stone-200 p-4 ' + (paso === i ? 'shadow-md' : '')}>
              <h3 className="font-semibold" aria-current={paso === i ? 'step' : undefined}>{i + 1}. {titulo}</h3>
              {paso === i && <form onSubmit={continuar} className="mt-4 space-y-4">
                {revision ? <p className="text-sm">{tarifas ? texto(metodo === 'efectivo' ? 'visita' : 'aviso') : texto('normal') + ' · ' + dinero.format(importe)}</p> :
                  paso === 0 ? ['reembolsable', 'no_reembolsable'].map(tipo =>
                    <label key={tipo} className={'block cursor-pointer rounded-xl border p-3 ' + (tipo === tarifa ? 'border-stone-900 bg-stone-50' : 'border-stone-200')}>
                      <span className="flex flex-wrap items-center gap-2 font-medium">
                        <input type="radio" name="tarifa" checked={tipo === tarifa} onChange={() => elegir(tipo)} className="accent-stone-900" />
                        {t('directos.' + tipo)} <strong className="ml-auto">{dinero.format(tarifas[tipo])}</strong>
                      </span>
                      <span className="mt-1 block text-sm text-stone-600">{politica(tipo)}</span>
                    </label>) :
                  paso === 2 ? <MetodoReserva metodo={metodo} elegir={setMetodo} cita={cita} agendar={setCita} mudanza={mudanza} /> :
                    <input type="date" aria-label={titulo} required min={hoy} value={mudanza} onChange={e => fechar(e.target.value)} className="w-full rounded-xl border p-3" />}
                <div className="flex items-center justify-end gap-4">
                  {paso > 0 && <button type="button" disabled={enviando} className="underline" onClick={() => avanzar(paso - 1)}>{texto('volver')}</button>}
                  <button type="submit" disabled={enviando} className={boton}>{texto(revision ? 'enviar' : 'siguiente')}</button>
                </div>
              </form>}
            </section>)}
        </div>
        <aside className="min-w-0 self-start space-y-4 rounded-2xl border border-stone-200 p-5" aria-live="polite">
          <div className="flex items-center gap-4">
            <img className="size-20 rounded-xl object-cover" src={fotoPublica(primeraFoto(cuarto), cuarto.cuarto_id)} alt="" />
            <div><strong>{cuarto.nombre || cuarto.tipo_cuarto}</strong><p className="text-sm">{cuarto.zona}</p></div>
          </div>
          {tarifas && <>
            <div><strong>{t('directos.' + tarifa)}</strong><p className="text-sm text-stone-600">{politica(tarifa)}</p></div>
            {metodo && metodo !== 'efectivo' && paso >= 2 &&
              <DestinoPago key={metodo} cuartoId={cuarto.cuarto_id} metodo={metodo} />}
            {metodo && <p>{t('directos.metodo')} · {t('directos.' + metodo)}</p>}
            {metodo === 'efectivo' && cita && <p>{t('directos.citaPropuesta')} · {cita.replace('T', ' ')} (Perú)</p>}
            {mudanza && <p>{t('directos.fechaMudanza')} · {mudanza.split('-').reverse().join('/')}</p>}
          </>}
          {tarifas !== undefined && <div className="flex flex-wrap justify-between gap-2 border-t border-stone-200 pt-4 font-semibold">
            <span>{tarifas ? t('directos.tarifas') : traducirPeriodo(cuarto.periodo)}</span>{dinero.format(importe)}
          </div>}
        </aside>
      </div>
    </dialog>, document.body);
}
