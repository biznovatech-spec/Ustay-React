import { Link } from 'react-router-dom';
import { Button } from '@/presentation/components/common/Button';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { fecha } from '@/presentation/components/supervision/comun';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { resumenPremium } from '@/infrastructure/services/premium.service';
import { importe } from '@/shared/busqueda';
import Medidor from '../Medidor';
import { EstadoPremium } from './piezas';
import { usePremium } from './contexto';
import { cuantos, tp } from '@/i18n/panel';

export default function Resumen() {
  const consulta = useConsulta(resumenPremium);
  const { activo } = usePremium();
  const d = consulta.datos;
  if (!d) return <EstadoCarga consulta={consulta} />;
  const nada = !d.cobros.length && !d.ocupados;

  return <div className="premium-pila entra">
    <section className="ims-superficie premium-caja">
      <div className="premium-fila">
        <h2>{d.por_atender ? cuantos(d.por_atender, '{{n}} cobro por atender', '{{n}} cobros por atender') : nada ? tp('Registra tu primer alquiler') : tp('Estás al día con tus cobros')}</h2>
        {activo && <Button to="/IMS/premium/alquileres/nuevo" variant={d.por_atender ? 'outline' : undefined}>{tp('Nuevo alquiler')}</Button>}
      </div>
      {!d.por_atender && <p className="premium-suave">{nada ? tp('Elige un cuarto, anota a tu inquilino y crearemos sus mensualidades.') : tp('No hay nada vencido ni por vencer en los próximos 7 días.')}</p>}
      {d.atender.length > 0 && <ul className="premium-lista">{d.atender.map((c) => <li key={c.cuota_id}>
        <Link to={`/IMS/premium/alquileres/${c.alquiler_id}`}>
          <span><strong>{c.inquilino}</strong><small>{c.cuarto} · {tp('vence el {{fecha}}', { fecha: fecha(c.vence) })}</small></span>
          <b>{importe(c.saldo, c.moneda)}</b><EstadoPremium valor={c.estado} />
        </Link>
      </li>)}</ul>}
      {d.por_atender > d.atender.length && <Link className="premium-enlace" to="/IMS/premium/cobros">{tp('Ver todos los cobros')}</Link>}
    </section>

    <dl className="premium-cifras">
      {d.cobros.map((c) => <div key={c.moneda}>
        <dt>{tp('Cobrado de lo que vence este mes')}</dt>
        <dd>{importe(c.cobrado, c.moneda)} <small>{tp('de {{total}}', { total: importe(c.esperado, c.moneda) })}</small></dd>
        <Medidor cantidad={Number(c.cobrado)} total={Number(c.esperado)} />
        {Number(c.vencido) > 0 && <p>{tp('{{importe}} vencidos en total', { importe: importe(c.vencido, c.moneda) })}</p>}
      </div>)}
      <div>
        <dt>{tp('Cuartos ocupados')}</dt>
        <dd>{d.ocupados} <small>{tp('de {{total}}', { total: d.cuartos })}</small></dd>
        <Medidor cantidad={d.ocupados} total={d.cuartos} />
        <p><Link to="/IMS/premium/cuartos">{tp('Ver cuartos')}</Link></p>
      </div>
      <div>
        <dt>{tp('Reparaciones abiertas')}</dt>
        <dd>{d.incidencias}</dd>
        <p><Link to="/IMS/premium/incidencias">{tp('Ver reparaciones')}</Link></p>
      </div>
    </dl>

    {d.terminan.length > 0 && <section className="ims-superficie premium-caja">
      <h2>{tp('Alquileres que terminan pronto')}</h2>
      <ul className="premium-lista">{d.terminan.map((a) => <li key={a.alquiler_id}>
        <Link to={`/IMS/premium/alquileres/${a.alquiler_id}`}>
          <span><strong>{a.inquilino}</strong><small>{a.cuarto} · {tp('termina el {{fecha}}', { fecha: fecha(a.fin) })}</small></span>
          <EstadoPremium valor={a.estado} />
        </Link>
      </li>)}</ul>
    </section>}
  </div>;
}
