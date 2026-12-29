import { tp } from '@/i18n/panel';

const ESTADOS = {
  prueba: ['si', 'Mes gratis'], activo: ['si', 'Activo'], cancelado: ['espera', 'Cancelado'], vencido: ['no', 'Vencido'], sin_plan: ['neutro', 'Sin plan'],
  vigente: ['si', 'Vigente'], proximo: ['espera', 'Por empezar'], por_cerrar: ['no', 'Por cerrar'], cerrado: ['neutro', 'Cerrado'], anulado: ['neutro', 'Anulado'],
  pagada: ['si', 'Pagada'], parcial: ['espera', 'Pago parcial'], pendiente: ['neutro', 'Pendiente'], vencida: ['no', 'Vencida'], anulada: ['neutro', 'Anulada'],
  sin_registrar: ['neutro', 'Sin registrar'], borrador: ['espera', 'Borrador'], confirmada: ['si', 'Confirmada'],
  abierta: ['no', 'Abierta'], en_curso: ['espera', 'En curso'], resuelta: ['si', 'Resuelta'],
};
export const MEDIOS = { yape: 'Yape', transferencia: 'Transferencia', efectivo: 'Efectivo', otro: 'Otro medio' };
export const ESTADOS_ARTICULO = { bueno: 'Bueno', desgaste: 'Con desgaste', danado: 'Dañado' };
export const PRIORIDADES = { alta: 'Alta', media: 'Media', baja: 'Baja' };
export const nombreEstado = (valor) => tp(ESTADOS[valor]?.[1] ?? valor);

export function EstadoPremium({ valor }) {
  return <span className={'ims-estado ims-estado-' + (ESTADOS[valor]?.[0] ?? 'neutro')}>{nombreEstado(valor)}</span>;
}

export function Campo({ titulo, ayuda, children, ancho }) {
  return <label className={'premium-campo' + (ancho ? ' premium-ancho' : '')}><span>{titulo}</span>{children}{ayuda && <small>{ayuda}</small>}</label>;
}

export function Opciones({ valores }) {
  return Object.entries(valores).map(([valor, texto]) => <option key={valor} value={valor}>{tp(texto)}</option>);
}

export function Fallo({ children }) {
  return children ? <p role="alert" className="premium-error">{children}</p> : null;
}

export function Filtros({ children, onFiltrar }) {
  return <form role="search" className="premium-filtros" onSubmit={(e) => { e.preventDefault(); onFiltrar(Object.fromEntries(new FormData(e.currentTarget))); }}>{children}</form>;
}
