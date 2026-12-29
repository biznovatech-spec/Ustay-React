import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { consultarCalendario } from '@/infrastructure/services/premium.service';
import { importe } from '@/shared/busqueda';
import { diaDePeru } from '@/shared/fechas';
import { nombreEstado } from './piezas';
import { regionActiva } from '@/i18n';
import { tp } from '@/i18n/panel';

const mover = (mes, n) => new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)) - 1 + n, 1)).toISOString().slice(0, 7);
const escribir = (dia, opciones) => new Date(dia + 'T12:00:00Z').toLocaleDateString(regionActiva(), { ...opciones, timeZone: 'UTC' });
const TIPOS = { entrada: 'Entra', salida: 'Sale' };

export default function Calendario() {
  const hoy = diaDePeru(new Date());
  const [mes, irA] = useState(hoy.slice(0, 7));
  const consulta = useConsulta(useCallback(() => consultarCalendario({ mes }), [mes]));
  const eventos = consulta.datos?.mes === mes ? consulta.datos.eventos : null;
  const dias = Array.from({ length: Number(new Date(Date.parse(mover(mes, 1) + '-01') - 86400000).toISOString().slice(8, 10)) }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`);
  // la semana empieza en lunes
  const hueco = (new Date(mes + '-01T12:00:00Z').getUTCDay() + 6) % 7;

  return <section className="premium-pila">
    <div className="premium-mes">
      <button type="button" aria-label={tp('Mes anterior')} onClick={() => irA(mover(mes, -1))}><FiChevronLeft /></button>
      <h2 aria-live="polite">{escribir(mes + '-01', { month: 'long', year: 'numeric' })}</h2>
      <button type="button" aria-label={tp('Mes siguiente')} onClick={() => irA(mover(mes, 1))}><FiChevronRight /></button>
      {mes !== hoy.slice(0, 7) && <button type="button" className="premium-enlace" onClick={() => irA(hoy.slice(0, 7))}>{tp('Hoy')}</button>}
    </div>
    {!eventos ? <EstadoCarga consulta={consulta} /> : <>
      {!eventos.length && <p role="status">{tp('No hay cobros, entradas ni salidas este mes.')}</p>}
      <div className="ims-superficie premium-calendario">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => <span key={n} className="premium-semana" aria-hidden>{escribir(`2024-01-0${n}`, { weekday: 'short' })}</span>)}
        <ol>{dias.map((d, i) => {
          const suyos = eventos.filter((e) => e.dia === d);
          return <li key={d} className={suyos.length ? undefined : 'premium-dia-libre'} style={i ? undefined : { gridColumnStart: hueco + 1 }} aria-current={d === hoy ? 'date' : undefined}>
            <time dateTime={d}><span className="premium-dia-largo">{escribir(d, { weekday: 'long', day: 'numeric' })}</span><span className="premium-dia-corto" aria-hidden>{i + 1}</span></time>
            {suyos.map((e, n) => <Link key={n} to={`/IMS/premium/alquileres/${e.alquiler_id}`} data-estado={e.estado ?? e.tipo}>
              <strong>{e.inquilino}</strong>
              <span>{e.tipo === 'mensualidad' ? `${importe(Number(e.saldo) || e.importe, e.moneda)} · ${nombreEstado(e.estado)}` : `${tp(TIPOS[e.tipo])} · ${e.cuarto}`}</span>
            </Link>)}
          </li>;
        })}</ol>
      </div>
    </>}
  </section>;
}
