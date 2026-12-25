import { useCallback, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { Button } from '@/presentation/components/common/Button';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import Registros from '@/presentation/components/supervision/Registros';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { consultarReporte, exportarReporte } from '@/infrastructure/services/premium.service';
import { importe } from '@/shared/busqueda';
import { diaDePeru } from '@/shared/fechas';
import Medidor from '../Medidor';
import { Campo, Fallo, Filtros } from './piezas';
import { useEnvio } from './contexto';
import { regionActiva } from '@/i18n';
import { tp } from '@/i18n/panel';

const nombreMes = (mes) => new Date(mes + '-15T12:00:00Z').toLocaleDateString(regionActiva(), { month: 'long', year: 'numeric', timeZone: 'UTC' });
const haceMeses = (mes, n) => new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5)) - 1 - n, 1)).toISOString().slice(0, 7);
const ARCHIVOS = [['mensualidades', 'Mensualidades'], ['abonos', 'Pagos'], ['alquileres', 'Alquileres']];

export default function Reportes() {
  const [rango, elegir] = useState(() => { const hasta = diaDePeru(new Date()).slice(0, 7); return { desde: haceMeses(hasta, 5), hasta }; });
  const { ocupado, error, enviar } = useEnvio();
  const consulta = useConsulta(useCallback(() => consultarReporte(rango), [rango]));
  const d = consulta.datos;
  const bajar = (que) => enviar(async () => {
    const enlace = URL.createObjectURL(await exportarReporte(que, rango));
    Object.assign(document.createElement('a'), { href: enlace, download: `viveaca-${que}-${rango.desde}-${rango.hasta}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(enlace), 1000);
  });

  return <section className="premium-pila">
    <Filtros onFiltrar={elegir}>
      <Campo titulo={tp('Desde')}><input name="desde" type="month" required min="2000-01" max="2099-12" defaultValue={rango.desde} /></Campo>
      <Campo titulo={tp('Hasta')}><input name="hasta" type="month" required min="2000-01" max="2099-12" defaultValue={rango.hasta} /></Campo>
      <Button type="submit" variant="outline">{tp('Ver')}</Button>
    </Filtros>
    {consulta.error ? <Fallo>{consulta.error.message}</Fallo> : !d ? <EstadoCarga consulta={consulta} /> : <div className="premium-pila entra">
      {!d.monedas.length && <p role="status">{tp('No hay cobros en estas fechas.')}</p>}
      {d.monedas.map((m) => <div key={m.moneda} className="premium-pila">
        <h2 className="premium-titulo">{m.moneda === 'USD' ? tp('Cobros en dólares') : tp('Cobros en soles')}</h2>
        <Registros consulta={{ datos: { items: m.meses } }} titulo={tp('Cobros por mes')} clave="mes" columnas={[
          [tp('Mes'), (f) => nombreMes(f.mes)],
          [tp('Vence ese mes'), (f) => importe(f.esperado, m.moneda), 'ims-tabla-cifra'],
          [tp('Pagado de eso'), (f) => importe(f.cobrado, m.moneda), 'ims-tabla-cifra'],
          [tp('Falta'), (f) => importe(f.saldo, m.moneda), 'ims-tabla-cifra'],
          [tp('Recibido en el mes'), (f) => importe(f.recibido, m.moneda), 'ims-tabla-cifra'],
          [tp('Reparaciones'), (f) => importe(f.gastos, m.moneda), 'ims-tabla-cifra'],
        ]} />
        {m.propiedades.length > 1 && <Registros consulta={{ datos: { items: m.propiedades } }} titulo={tp('Cobros por propiedad')} clave="propiedad" columnas={[
          [tp('Propiedad'), (f) => f.propiedad],
          [tp('Vence'), (f) => importe(f.esperado, m.moneda), 'ims-tabla-cifra'],
          [tp('Pagado de eso'), (f) => importe(f.cobrado, m.moneda), 'ims-tabla-cifra'],
          [tp('Falta'), (f) => importe(f.saldo, m.moneda), 'ims-tabla-cifra'],
        ]} />}
      </div>)}
      <section className="ims-superficie premium-caja">
        <h2>{tp('Ocupación')}</h2>
        <p className="premium-suave">{tp('Días con inquilino, contando los cuartos que tienes hoy.')}</p>
        <ul className="premium-ocupacion">{d.ocupacion.map((o) => <li key={o.mes}><span>{nombreMes(o.mes)}</span>
          <Medidor cantidad={o.ocupados} total={o.posibles} descripcion={tp('{{mes}}: {{ocupados}} de {{posibles}} días', { mes: nombreMes(o.mes), ocupados: o.ocupados, posibles: o.posibles })} /></li>)}</ul>
      </section>
      <section className="ims-superficie premium-caja">
        <h2>{tp('Descargar para Excel')}</h2>
        <div className="premium-botones">{ARCHIVOS.map(([que, texto]) => <Button key={que} variant="outline" disabled={ocupado} onClick={() => bajar(que)}><FiDownload aria-hidden />{tp(texto)}</Button>)}</div>
        <p className="premium-suave">{tp('Los archivos llevan datos de tus inquilinos. Guárdalos en un lugar seguro.')}</p>
        <Fallo>{error}</Fallo>
      </section>
    </div>}
  </section>;
}
