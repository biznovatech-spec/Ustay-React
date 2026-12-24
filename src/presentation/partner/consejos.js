import { cuantos, tp } from '@/i18n/panel';

const TOPE = 3;
const COMPARABLES = 3;
const NOTA_BAJA = 3.5;
const vistas = c => c.vistas ?? 0;

// un consejo por cuarto, del que mas pesa al que menos. `chats` son los hilos del partner:
// sin ellos no se sabe si un cuarto cerrado esta reservado, asi que no se opina sobre el
export function consejosDe(cuartos, chats) {
  const reservados = new Set(chats?.filter(c => c.reserva_estado === 'Aceptada').map(c => c.cuarto_id));
  const libres = cuartos.filter(c => c.disponibilidad === 1);
  const media = libres.reduce((suma, c) => suma + vistas(c), 0) / (libres.length || 1);

  const cerrados = !chats ? [] : cuartos
    .filter(c => c.disponibilidad !== 1 && vistas(c) > 0 && !reservados.has(c.cuarto_id))
    .sort((a, b) => vistas(b) - vistas(a))
    .map(c => ({ id: c.cuarto_id, titulo: tp('{{nombre}} no está disponible', { nombre: c.nombre }),
      texto: cuantos(vistas(c), 'Tiene {{n}} vista. Si ya se desocupó, vuelve a publicarlo.', 'Tiene {{n}} vistas. Si ya se desocupó, vuelve a publicarlo.') }));
  const valorados = cuartos
    .filter(c => c.resenas >= 2 && c.promedio < NOTA_BAJA)
    .sort((a, b) => a.promedio - b.promedio)
    .map(c => ({ id: c.cuarto_id, titulo: tp('{{nombre}} tiene {{promedio}} de 5', { nombre: c.nombre, promedio: c.promedio }),
      texto: tp('Lee sus {{resenas}} reseñas para saber qué corregir.', { resenas: c.resenas }) }));
  // con uno o dos cuartos la media no dice nada
  const pocoVistos = libres.length < COMPARABLES ? [] : libres
    .filter(c => vistas(c) < media / 2)
    .sort((a, b) => vistas(a) - vistas(b))
    .map(c => ({ id: c.cuarto_id, titulo: tp('{{nombre}} se ve poco', { nombre: c.nombre }),
      texto: cuantos(vistas(c), 'Tiene {{n}} vista y tus cuartos disponibles promedian {{media}}. Revisa sus fotos y su precio.',
      'Tiene {{n}} vistas y tus cuartos disponibles promedian {{media}}. Revisa sus fotos y su precio.', { media: Math.round(media) }) }));

  // primero el mejor de cada tipo, para que uno solo no ocupe todo el espacio
  const grupos = [cerrados, valorados, pocoVistos];
  const orden = Array.from({ length: TOPE }, (_, i) => grupos.map(g => g[i])).flat().filter(Boolean);
  return orden.filter((c, i) => orden.findIndex(o => o.id === c.id) === i).slice(0, TOPE);
}
