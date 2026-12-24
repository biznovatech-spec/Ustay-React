import { diaDePeru } from '@/shared/fechas';
import { cuantos } from '@/i18n/panel';

const cifra = new Intl.NumberFormat('es-PE');

// compara con el dia mas antiguo del periodo y dice de cuando es: al principio no habra 30 dias
export function comparar(actual, antes, clave) {
  const dias = antes ? Math.round((Date.parse(diaDePeru(new Date())) - Date.parse(antes.dia)) / 86400000) : 0;
  if (dias < 1) return null;
  const cambio = actual - antes[clave];
  if (!cambio) return cuantos(dias, 'Igual que ayer', 'Igual que hace {{n}} días');
  const datos = { cambio: cifra.format(Math.abs(cambio)) };
  return cambio > 0
    ? cuantos(dias, '{{cambio}} más que ayer', '{{cambio}} más que hace {{n}} días', datos)
    : cuantos(dias, '{{cambio}} menos que ayer', '{{cambio}} menos que hace {{n}} días', datos);
}
