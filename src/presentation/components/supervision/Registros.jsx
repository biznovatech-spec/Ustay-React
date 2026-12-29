import { Paginator } from '@/presentation/components/common/Paginator';
import EstadoCarga from './EstadoCarga';
import { tp } from '@/i18n/panel';

// una cosa con nombre: su foto, si tiene, y debajo lo que ayuda a reconocerla
export function Ficha({ foto, titulo, children }) {
  return <span className="ims-ficha">
    {foto && <img src={foto} alt="" loading="lazy" />}
    <span><strong>{titulo}</strong>{children && <small>{children}</small>}</span>
  </span>;
}

// los listados del panel. Cada columna es [titulo, que pinta, clase] y la primera nombra la fila.
// en el celular cada fila se lee como una ficha; los roles se escriben porque el CSS se los quita a la tabla
export default function Registros({ consulta, titulo, columnas, clave, vacio = tp('No hay registros.') }) {
  const items = consulta.datos?.items;
  if (consulta.error || !items) return <EstadoCarga consulta={consulta} />;
  if (!items.length) return <p role="status">{vacio}</p>;
  return <>
    <div className="ims-tabla ims-tabla-media ims-fichas entra" aria-busy={consulta.cargando || undefined}>
      <div className="overflow-x-auto" role="region" aria-label={titulo} tabIndex={0}>
        <table role="table" aria-label={titulo}>
          <thead role="rowgroup"><tr role="row">{columnas.map(([nombre, , clase]) =>
            <th key={nombre} role="columnheader" scope="col" className={clase}>{nombre}</th>)}</tr></thead>
          <tbody role="rowgroup">{items.map(item => <tr key={item[clave]} role="row">
            {columnas.map(([nombre, pinta, clase]) => <td key={nombre} role="cell" data-titulo={nombre} className={clase}>{pinta(item) ?? '—'}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
    </div>
    <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
  </>;
}
