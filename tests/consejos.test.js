import { expect, it } from 'vitest';
import { consejosDe } from '@/presentation/partner/consejos';

const cuarto = (cuarto_id, datos) => ({ cuarto_id, nombre: 'Cuarto ' + cuarto_id, disponibilidad: 1, vistas: 20, resenas: 0, promedio: null, ...datos });
const ids = (...datos) => consejosDe(...datos).map((c) => c.id);

it('sugiere republicar un cuarto cerrado, salvo que esté reservado o no se sepa', () => {
  const cuartos = [cuarto(1, { disponibilidad: 0, vistas: 39 })];
  expect(ids(cuartos, [])).toEqual([1]);
  expect(ids(cuartos, [{ cuarto_id: 1, reserva_estado: 'Aceptada' }])).toEqual([]);
  expect(ids(cuartos, undefined)).toEqual([]);
});

it('solo compara vistas cuando hay con qué comparar', () => {
  const poco = cuarto(3, { vistas: 3 });
  expect(ids([cuarto(1), poco], [])).toEqual([]);
  expect(ids([cuarto(1), cuarto(2), poco], [])).toEqual([3]);
});

it('da un consejo por cuarto y tres como máximo', () => {
  const cuartos = [
    cuarto(1, { disponibilidad: 0, vistas: 50, resenas: 3, promedio: 2 }),
    cuarto(2, { disponibilidad: 0, vistas: 9 }), cuarto(3, { vistas: 0 }), cuarto(4), cuarto(5), cuarto(6),
  ];
  expect(ids(cuartos, [])).toEqual([1, 3, 2]);
});
