import { ESTADOS_ARTICULO } from './piezas';
import { fecha } from '@/presentation/components/supervision/comun';
import { tp } from '@/i18n/panel';

const ESTADOS = Object.keys(ESTADOS_ARTICULO);
export const MAX_ARTICULOS = 60;
export const MAX_FOTOS = 5;

const estadoDe = (a) => {
  const con = ESTADOS.filter((e) => a[e] > 0);
  return con.length === 1 ? con[0] : null;
};

// lo que se edita. Una fila se anota con un solo estado o, si son varias unidades que volvieron, repartida entre los tres
export const filaDe = (a) => ({
  linea: a.linea, nombre: a.nombre, nota: a.nota ?? '', fotos: a.fotos ?? [], entregado: a.entregado ?? null,
  repartida: a.cantidad > 1 && Boolean(a.entregado || !a.estado) || a.entregado?.cantidad > 1,
  cantidad: a.cantidad, estado: a.estado ?? '', bueno: a.bueno, desgaste: a.desgaste, danado: a.danado,
});
export const filaNueva = () => ({
  linea: crypto.randomUUID(), nombre: '', nota: '', fotos: [], entregado: null, repartida: false, cantidad: 1, estado: 'bueno', bueno: 1, desgaste: 0, danado: 0,
});

// la fila tal como la guarda y la compara el servidor
export const articuloDe = (f) => {
  const partes = { bueno: 0, desgaste: 0, danado: 0 };
  if (f.repartida) for (const e of ESTADOS) partes[e] = Number(f[e]) || 0;
  else if (f.estado) partes[f.estado] = f.entregado ? 1 : Number(f.cantidad) || 0;
  const cantidad = partes.bueno + partes.desgaste + partes.danado;
  return {
    linea: f.linea, nombre: f.nombre.trim(), cantidad, ...partes, nota: f.nota.trim(), fotos: f.fotos, estado: estadoDe(partes),
    entregado: f.entregado, adicional: !f.entregado, falta: f.entregado ? Math.max(f.entregado.cantidad - cantidad, 0) : 0,
  };
};
export const envioDe = (tipo, { linea, nombre, cantidad, bueno, desgaste, danado, nota, estado }) =>
  (tipo === 'entrega' ? { linea, nombre, cantidad, estado, nota } : { linea, nombre, cantidad, bueno, desgaste, danado, nota });

export const condicion = (a) => {
  const partes = a.estado && a.bueno === undefined ? { [a.estado]: a.cantidad } : a;
  return [partes.bueno > 0 && tp('{{n}} en buen estado', { n: partes.bueno }), partes.desgaste > 0 && tp('{{n}} con desgaste', { n: partes.desgaste }),
    partes.danado > 0 && tp('{{n}} con daño', { n: partes.danado })].filter(Boolean).join(', ') || tp('No volvió');
};

// lo que cambio entre la entrega y la devolucion. Un daño que ya estaba al entregar no es nuevo
export const diferencias = (a) => {
  const antes = a.entregado?.estado;
  return [
    a.adicional && ['neutro', tp('Adicional')],
    a.falta > 0 && ['no', tp('Falta {{n}}', { n: a.falta })],
    a.danado > 0 && antes !== 'danado' && ['no', tp('{{n}} con daño', { n: a.danado })],
    a.desgaste > 0 && (a.adicional || antes === 'bueno') && ['espera', tp('{{n}} con desgaste', { n: a.desgaste })],
  ].filter(Boolean);
};

// lo que se propone al crear la reparacion: el partner lo cambia si quiere
export const sugerencia = (a, motivo, devolucion, alquiler) => {
  const dia = fecha(devolucion.fecha);
  const detalle = motivo === 'danado'
    ? tp('Devolución del {{fecha}}: {{n}} con daño.', { fecha: dia, n: a.danado })
    : tp('Devolución del {{fecha}}: falta {{n}} de {{total}}.', { fecha: dia, n: a.falta, total: a.entregado.cantidad });
  return {
    titulo: (motivo === 'danado' ? tp('Reparar: {{nombre}}', { nombre: a.nombre }) : tp('Reponer: {{nombre}}', { nombre: a.nombre })).slice(0, 120),
    detalle: [detalle, a.nota].filter(Boolean).join(' '),
    cuarto: alquiler.cuarto + ' · ' + alquiler.propiedad,
    devolucion: { alquiler_id: alquiler.alquiler_id, linea: a.linea, motivo },
  };
};
