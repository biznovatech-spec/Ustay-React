// una parte de un total; con `descripcion` tambien escribe el porcentaje y se anuncia como imagen
export default function Medidor({ cantidad, total, descripcion, ancho = false }) {
  const valor = total ? cantidad / total * 100 : 0;
  const barra = <span className="ims-medidor-pista" aria-hidden="true"><span style={{ width: valor + '%' }} /></span>;
  if (!descripcion) return <div className={'ims-medidor' + (ancho ? ' ims-medidor-ancho' : '')}>{barra}</div>;
  return <div className={'ims-medidor' + (ancho ? ' ims-medidor-ancho' : '')} role="img" aria-label={descripcion}>
    {barra}
    <span className="ims-medidor-valor">{total ? <>{Math.round(valor)}<small>%</small></> : '—'}</span>
  </div>;
}
