import { diaDePeru } from '@/shared/fechas';

const cifra = new Intl.NumberFormat('es-PE');

// compara con el dia mas antiguo del periodo y dice de cuando es: al principio no habra 30 dias
export function comparar(actual, antes, clave) {
  const dias = antes ? Math.round((Date.parse(diaDePeru(new Date())) - Date.parse(antes.dia)) / 86400000) : 0;
  if (dias < 1) return null;
  const cambio = actual - antes[clave];
  const cuando = dias === 1 ? 'ayer' : 'hace ' + dias + ' días';
  return (cambio ? cifra.format(Math.abs(cambio)) + (cambio > 0 ? ' más que ' : ' menos que ') : 'Igual que ') + cuando;
}
