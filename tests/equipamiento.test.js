import { it, expect } from 'vitest';
import { listarEquipamiento } from '@/shared/equipamiento';
it('muestra cantidades positivas con singular o plural', () => {
  expect(listarEquipamiento({ camas: 1, camarotes: 2, sillas: 3, mesas: 0 })).toEqual(['1 cama','2 camarotes','3 sillas']);
  expect(listarEquipamiento(undefined)).toEqual([]);
});
