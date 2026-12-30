import { tp } from '@/i18n/panel';

const TONOS = {
  Verificado: 'si', Activa: 'si', Aprobado: 'si', Acreditada: 'si', Pendiente: 'espera',
  Rechazado: 'no', Rechazada: 'no', Anulada: 'no', 'No verificado': 'no',
};

export default function Estado({ valor, children }) {
  return valor ? <span className={'ims-estado ims-estado-' + (TONOS[valor] ?? 'neutro')}>{children ?? tp(valor)}</span> : '—';
}
