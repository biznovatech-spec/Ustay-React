const TONOS = {
  Verificado: 'si', Activa: 'si', Aprobado: 'si', Pendiente: 'espera', Rechazado: 'no', 'No verificado': 'no',
};

export default function Estado({ valor }) {
  return valor ? <span className={'ims-estado ims-estado-' + (TONOS[valor] ?? 'neutro')}>{valor}</span> : '—';
}
