import Registros from '@/presentation/components/supervision/Registros';
import { Fotos } from './FotosInventario';
import { ESTADOS_ARTICULO, EstadoPremium } from './piezas';
import { condicion, diferencias } from './comparacion';
import { tp } from '@/i18n/panel';

const Lado = ({ a, articulo }) => <span className="premium-lado">{condicion(a)}{a.nota && <small>{a.nota}</small>}<Fotos ids={a.fotos} articulo={articulo} /></span>;

// la entrega se lee como una lista; la devolucion, comparada articulo por articulo
export function Articulos({ tipo, articulos, reparaciones = [], reparar }) {
  const consulta = { datos: { items: articulos } };
  if (tipo === 'entrega') return <Registros consulta={consulta} titulo={tp('Artículos entregados')} clave="linea" vacio={tp('No hay artículos.')} columnas={[
    [tp('Artículo'), (a) => <strong>{a.nombre}</strong>],
    [tp('Cantidad'), (a) => a.cantidad, 'ims-tabla-cifra'],
    [tp('Estado'), (a) => tp(ESTADOS_ARTICULO[a.estado])],
    [tp('Observaciones'), (a) => a.nota || undefined, 'premium-nota'],
    [tp('Fotos'), (a) => (a.fotos.length ? <Fotos ids={a.fotos} articulo={a.nombre} /> : undefined)],
  ]} />;

  const reparacion = (a) => {
    const motivos = [a.danado > 0 && 'danado', a.falta > 0 && 'faltante'].filter(Boolean);
    const cosas = motivos.map((motivo) => {
      const hecha = reparaciones.find((n) => n.linea === a.linea && n.motivo === motivo);
      if (hecha) return <span key={motivo} className="premium-reparacion"><a className="premium-enlace" href={'#reparacion-' + hecha.incidencia_id}>{tp('Ver reparación')}</a><EstadoPremium valor={hecha.estado} /></span>;
      return reparar && <button key={motivo} type="button" className="premium-enlace" onClick={() => reparar(a, motivo)}
        aria-label={motivo === 'danado' ? tp('Crear reparación por el daño de {{nombre}}', { nombre: a.nombre }) : tp('Crear reparación por lo que falta de {{nombre}}', { nombre: a.nombre })}>
        {motivos.length < 2 ? tp('Crear reparación') : motivo === 'danado' ? tp('Crear reparación por el daño') : tp('Crear reparación por lo que falta')}</button>;
    }).filter(Boolean);
    return cosas.length ? <span className="premium-lado">{cosas}</span> : undefined;
  };
  const conReparacion = reparar || reparaciones.length > 0;
  return <Registros consulta={consulta} titulo={tp('Entrega y devolución comparadas')} clave="linea" vacio={tp('No hay artículos.')} columnas={[
    [tp('Artículo'), (a) => <strong>{a.nombre}</strong>],
    [tp('Entregado'), (a) => a.entregado && <Lado a={a.entregado} articulo={a.nombre} />],
    [tp('Devuelto'), (a) => <Lado a={a} articulo={a.nombre} />],
    [tp('Diferencia'), (a) => {
      const cambios = diferencias(a);
      return <span className="premium-diferencias">{cambios.length ? cambios.map(([tono, texto]) => <span key={texto} className={'ims-estado ims-estado-' + tono}>{texto}</span>)
        : <span className="premium-suave">{tp('Sin novedad')}</span>}</span>;
    }],
    ...(conReparacion ? [[tp('Reparación'), reparacion]] : []),
  ]} />;
}
