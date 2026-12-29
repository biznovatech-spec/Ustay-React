import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/presentation/components/common/Button';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import Registros, { Ficha } from '@/presentation/components/supervision/Registros';
import { fecha } from '@/presentation/components/supervision/comun';
import { listarAlquileres, listarInquilinos, listarMensualidades, listarOcupacion } from '@/infrastructure/services/premium.service';
import { importe } from '@/shared/busqueda';
import { fotoPublica } from '@/shared/fotos';
import { Campo, EstadoPremium, Filtros, Opciones } from './piezas';
import { usePremium } from './contexto';
import { cuantos, tp } from '@/i18n/panel';

const lugar = (x) => x.cuarto + ' · ' + x.propiedad;

export function TablaAlquileres({ filtros, vacio }) {
  const consulta = usePaginado(listarAlquileres, { parametros: filtros });
  return <Registros consulta={consulta} titulo={tp('Alquileres')} clave="alquiler_id" vacio={vacio} columnas={[
    [tp('Inquilino'), (a) => <Link className="premium-fila-enlace" to={`/IMS/premium/alquileres/${a.alquiler_id}`}><Ficha titulo={a.inquilino}>{lugar(a)}</Ficha></Link>],
    [tp('Fechas'), (a) => fecha(a.inicio) + ' – ' + fecha(a.fin)],
    [tp('Al mes'), (a) => importe(a.importe, a.moneda), 'ims-tabla-cifra'],
    [tp('Vencido'), (a) => (Number(a.vencido) > 0 ? importe(a.vencido, a.moneda) : undefined), 'ims-tabla-cifra'],
    [tp('Estado'), (a) => <EstadoPremium valor={a.estado} />],
  ]} />;
}

export function Alquileres() {
  const [filtros, filtrar] = useState({});
  const { activo } = usePremium();
  return <section className="premium-pila">
    <div className="premium-fila">
      <Filtros onFiltrar={filtrar}>
        <Campo titulo={tp('Buscar')}><input name="buscar" type="search" maxLength={120} placeholder={tp('Inquilino, cuarto o casa')} /></Campo>
        <Campo titulo={tp('Estado')}><select name="estado"><option value="">{tp('Todos')}</option>
          <Opciones valores={{ vigente: 'Vigente', proximo: 'Por empezar', por_cerrar: 'Por cerrar', cerrado: 'Cerrado', anulado: 'Anulado' }} /></select></Campo>
        <Button type="submit" variant="outline">{tp('Filtrar')}</Button>
      </Filtros>
      {activo && <Button to="nuevo">{tp('Nuevo alquiler')}</Button>}
    </div>
    <TablaAlquileres filtros={filtros} vacio={tp('No hay alquileres para mostrar.')} />
  </section>;
}

export function Cobros() {
  const [filtros, filtrar] = useState({});
  const consulta = usePaginado(listarMensualidades, { parametros: filtros });
  return <section className="premium-pila">
    <p className="premium-suave">{tp('Son los pagos que tus inquilinos te hacen a ti. Viveaca no los cobra ni les aplica comisión.')}</p>
    <Filtros onFiltrar={filtrar}>
      <Campo titulo={tp('Buscar')}><input name="buscar" type="search" maxLength={120} placeholder={tp('Inquilino, cuarto o casa')} /></Campo>
      <Campo titulo={tp('Estado')}><select name="estado"><option value="">{tp('Todos')}</option>
        <Opciones valores={{ vencida: 'Vencida', parcial: 'Pago parcial', pendiente: 'Pendiente', pagada: 'Pagada', anulada: 'Anulada' }} /></select></Campo>
      <Campo titulo={tp('Vence en')}><input name="mes" type="month" min="2000-01" max="2099-12" /></Campo>
      <Button type="submit" variant="outline">{tp('Filtrar')}</Button>
    </Filtros>
    <Registros consulta={consulta} titulo={tp('Cobros')} clave="cuota_id" vacio={tp('No hay mensualidades para mostrar.')} columnas={[
      [tp('Inquilino'), (c) => <Link className="premium-fila-enlace" to={`/IMS/premium/alquileres/${c.alquiler_id}#cuota-${c.cuota_id}`}><Ficha titulo={c.inquilino}>{lugar(c)}</Ficha></Link>],
      [tp('Vence'), (c) => fecha(c.vence)],
      [tp('Importe'), (c) => importe(c.importe, c.moneda), 'ims-tabla-cifra'],
      [tp('Falta'), (c) => importe(c.saldo, c.moneda), 'ims-tabla-cifra'],
      [tp('Estado'), (c) => <EstadoPremium valor={c.estado} />],
    ]} />
  </section>;
}

export function Inquilinos() {
  const [filtros, filtrar] = useState({});
  const { activo } = usePremium();
  const consulta = usePaginado(listarInquilinos, { parametros: filtros });
  return <section className="premium-pila">
    <div className="premium-fila">
      <Filtros onFiltrar={filtrar}>
        <Campo titulo={tp('Buscar')}><input name="buscar" type="search" maxLength={120} placeholder={tp('Nombre, teléfono o correo')} /></Campo>
        <Button type="submit" variant="outline">{tp('Buscar')}</Button>
      </Filtros>
      {activo && <Button to="nuevo">{tp('Nuevo inquilino')}</Button>}
    </div>
    <Registros consulta={consulta} titulo={tp('Inquilinos')} clave="inquilino_id" vacio={tp('No hay inquilinos para mostrar.')} columnas={[
      [tp('Inquilino'), (i) => <Link className="premium-fila-enlace" to={String(i.inquilino_id)}><Ficha titulo={i.nombre}>{[i.telefono, i.correo].filter(Boolean).join(' · ')}</Ficha></Link>],
      [tp('Vive en'), (i) => i.vive_en ?? undefined, 'ims-tabla-texto'],
      [tp('Alquileres'), (i) => i.alquileres, 'ims-tabla-cifra'],
    ]} />
  </section>;
}

function Avisos({ cuarto: c }) {
  if (c.choques?.length) return <span className="premium-aviso">{tp('Coincide con una reserva aceptada de {{nombre}}', { nombre: c.choques[0].estudiante })}</span>;
  if (c.alquiler_id && c.publicado) return <span className="premium-aviso">{tp('Está ocupado, pero sigue disponible en el catálogo')}</span>;
  return tp(c.publicado ? 'Disponible' : c.reservado ? 'Reservado en Viveaca' : 'No disponible');
}

export function Cuartos() {
  const [estado, elegir] = useState('');
  const { activo } = usePremium();
  const consulta = usePaginado(useCallback((p) => listarOcupacion(p), []), { parametros: { estado } });
  return <section className="premium-pila">
    <p className="premium-suave">{tp('La ocupación que anotas aquí no cambia el catálogo. Para dejar de publicar un cuarto, hazlo desde Cuartos.')}</p>
    <div className="premium-vistas" role="group" aria-label={tp('Qué ver')}>
      {[['', 'Todos'], ['ocupado', 'Ocupados'], ['libre', 'Libres']].map(([valor, texto]) =>
        <button key={texto} type="button" aria-pressed={estado === valor} onClick={() => elegir(valor)}>{tp(texto)}</button>)}
    </div>
    <Registros consulta={consulta} titulo={tp('Cuartos')} clave="cuarto_id" vacio={tp('No hay cuartos para mostrar.')} columnas={[
      [tp('Cuarto'), (c) => <Ficha foto={fotoPublica(c.foto, c.cuarto_id)} titulo={c.nombre}>{c.propiedad}</Ficha>],
      [tp('Inquilino'), (c) => c.alquiler_id
        ? <Link className="premium-fila-enlace" to={`/IMS/premium/alquileres/${c.alquiler_id}`}><Ficha titulo={c.inquilino}>{tp('hasta el {{fecha}}', { fecha: fecha(c.fin) })}</Ficha></Link>
        : c.siguiente_id ? <Link className="premium-fila-enlace" to={`/IMS/premium/alquileres/${c.siguiente_id}`}><Ficha titulo={c.siguiente}>{tp('desde el {{fecha}}', { fecha: fecha(c.siguiente_inicio) })}</Ficha></Link>
          : activo ? <Link className="premium-enlace" to={`/IMS/premium/alquileres/nuevo?cuarto=${c.cuarto_id}`}>{tp('Registrar alquiler')}</Link> : tp('Libre')],
      [tp('En el catálogo'), (c) => <Avisos cuarto={c} />, 'ims-tabla-texto'],
      [tp('Historial'), (c) => <Link className="premium-enlace" aria-label={tp('Historial de {{nombre}}', { nombre: c.nombre })} to={String(c.cuarto_id)}>{tp('Ver')}</Link>],
    ]} />
    {consulta.paginacion && <p className="premium-suave">{cuantos(consulta.paginacion.total, '{{n}} cuarto', '{{n}} cuartos')}</p>}
  </section>;
}
