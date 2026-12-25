import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/presentation/components/common/Button';
import { Paginator } from '@/presentation/components/common/Paginator';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { dia } from '@/presentation/components/supervision/comun';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { avanzarIncidencia, crearIncidencia, listarIncidencias, listarOcupacion, todos } from '@/infrastructure/services/premium.service';
import { importe } from '@/shared/busqueda';
import { Campo, EstadoPremium, Fallo, Opciones, PRIORIDADES } from './piezas';
import { datosDe, useEnvio, usePremium } from './contexto';
import { tp } from '@/i18n/panel';

const ESTADOS = { abierta: 'Abierta', en_curso: 'En curso', resuelta: 'Resuelta' };

// desde: el articulo de una devolucion. Trae sugerencias que se pueden cambiar y el cuarto ya puesto
export function Nueva({ alGuardar, cerrar, desde }) {
  const consulta = useConsulta(useCallback(() => todos(listarOcupacion), []), { activo: !desde });
  const conClave = useClaveOperacion();
  const { ocupado, error, enviar } = useEnvio();
  if (!desde && !consulta.datos) return <EstadoCarga consulta={consulta} />;
  return <form className="ims-superficie premium-form" onSubmit={(e) => {
    const d = datosDe(e);
    enviar(async () => { await crearIncidencia(conClave(desde ? { ...d, devolucion: desde.devolucion } : { ...d, cuarto_id: Number(d.cuarto_id) })); await alGuardar(); });
  }}>
    <fieldset><legend>{tp('Nueva reparación')}</legend>
      <Campo titulo={tp('Qué pasa')} ancho><input name="titulo" required maxLength={120} placeholder={tp('Por ejemplo, gotea el caño')} defaultValue={desde?.titulo} autoFocus={Boolean(desde)} /></Campo>
      {desde ? <div className="premium-campo"><span>{tp('Cuarto')}</span><p>{desde.cuarto}</p></div>
        : <Campo titulo={tp('Cuarto')}><select name="cuarto_id" required>{consulta.datos.map((c) => <option key={c.cuarto_id} value={c.cuarto_id}>{c.nombre} · {c.propiedad}</option>)}</select></Campo>}
      <Campo titulo={tp('Prioridad')}><select name="prioridad" defaultValue="media"><Opciones valores={PRIORIDADES} /></select></Campo>
      <Campo titulo={tp('Detalle (opcional)')} ancho><textarea name="detalle" rows={2} maxLength={1000} defaultValue={desde?.detalle} /></Campo>
    </fieldset>
    <Fallo>{error}</Fallo>
    <div className="premium-botones"><Button type="submit" busy={ocupado}>{tp('Guardar reparación')}</Button><Button variant="ghost" onClick={cerrar}>{tp('Volver')}</Button></div>
  </form>;
}

export function Incidencia({ incidencia: n, actualizar, enAlquiler }) {
  const { activo } = usePremium();
  const [editando, editar] = useState(false);
  const { ocupado, error, enviar } = useEnvio();
  return <article id={'reparacion-' + n.incidencia_id} className="premium-caja">
    <div className="premium-fila">
      <div><h3>{n.titulo}</h3><p className="premium-suave">{n.cuarto} · {n.propiedad}</p></div>
      <EstadoPremium valor={n.estado} />
    </div>
    <p className="premium-suave">{tp('Prioridad {{prioridad}}', { prioridad: tp(PRIORIDADES[n.prioridad]).toLowerCase() })} · {tp('anotada el {{fecha}}', { fecha: dia(n.creada_en) })}
      {n.resuelta_en && ' · ' + tp('resuelta el {{fecha}}', { fecha: dia(n.resuelta_en) })}{n.costo != null && ' · ' + importe(n.costo, n.moneda)}</p>
    {n.detalle && <p className="premium-texto">{n.detalle}</p>}
    {n.alquiler_id && !enAlquiler && <Link className="premium-enlace" to={`/IMS/premium/alquileres/${n.alquiler_id}#inventario`}>{tp('Ver la devolución de {{nombre}}', { nombre: n.inquilino })}</Link>}
    {n.solucion && <p className="premium-texto"><strong>{tp('Qué se hizo')}</strong> · {n.solucion}</p>}
    {activo && !editando && <div className="premium-atajos"><button type="button" aria-label={tp('Actualizar {{nombre}}', { nombre: n.titulo })} onClick={() => editar(true)}>{tp('Actualizar')}</button></div>}
    {editando && <form className="premium-campos" onSubmit={(e) => { const d = datosDe(e); enviar(async () => { await avanzarIncidencia(n.incidencia_id, d); editar(false); await actualizar(); }); }}>
      <Campo titulo={tp('Estado')}><select name="estado" defaultValue={n.estado}><Opciones valores={ESTADOS} /></select></Campo>
      <Campo titulo={tp('Prioridad')}><select name="prioridad" defaultValue={n.prioridad}><Opciones valores={PRIORIDADES} /></select></Campo>
      <Campo titulo={tp('Costo (opcional)')}><input name="costo" inputMode="decimal" pattern="\d{1,8}(\.\d{1,2})?" title={tp('Un número con hasta dos decimales')} defaultValue={n.costo ?? ''} /></Campo>
      <Campo titulo={tp('Moneda')}><select name="moneda" defaultValue={n.moneda}><option value="PEN">{tp('Soles')}</option><option value="USD">{tp('Dólares')}</option></select></Campo>
      <Campo titulo={tp('Qué se hizo (opcional)')} ancho><textarea name="solucion" rows={2} maxLength={1000} defaultValue={n.solucion ?? ''} /></Campo>
      <div className="premium-botones premium-ancho"><Button type="submit" busy={ocupado}>{tp('Guardar')}</Button><Button variant="ghost" onClick={() => editar(false)}>{tp('Volver')}</Button></div>
    </form>}
    <Fallo>{error}</Fallo>
  </article>;
}

export default function Incidencias({ cuarto }) {
  const { activo } = usePremium();
  const [estado, elegir] = useState('');
  const [nueva, abrir] = useState(false);
  const consulta = usePaginado(listarIncidencias, { parametros: { estado, cuarto } });
  const items = consulta.datos?.items;
  return <section className="premium-pila">
    <div className="premium-fila">
      <div className="premium-vistas" role="group" aria-label={tp('Qué ver')}>{[['', 'Todas'], ['abierta', 'Abiertas'], ['en_curso', 'En curso'], ['resuelta', 'Resueltas']].map(([valor, texto]) =>
        <button key={texto} type="button" aria-pressed={estado === valor} onClick={() => elegir(valor)}>{tp(texto)}</button>)}</div>
      {activo && !cuarto && !nueva && <Button onClick={() => abrir(true)}>{tp('Nueva reparación')}</Button>}
    </div>
    {nueva && <Nueva cerrar={() => abrir(false)} alGuardar={async () => { abrir(false); await consulta.recargar(); }} />}
    {consulta.error || !items ? <EstadoCarga consulta={consulta} /> : <>
      {!items.length && <p role="status">{tp('No hay reparaciones para mostrar.')}</p>}
      {items.map((n) => <Incidencia key={n.incidencia_id} incidencia={n} actualizar={consulta.recargar} />)}
      <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
    </>}
  </section>;
}
