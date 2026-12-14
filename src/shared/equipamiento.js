export const EQUIPAMIENTO = {
  camas: ['cama', 'camas'], camarotes: ['camarote', 'camarotes'],
  sillas: ['silla', 'sillas'], mesas: ['mesa', 'mesas'],
  escritorios: ['escritorio', 'escritorios'], lavadoras: ['lavadora', 'lavadoras'],
  armarios: ['armario', 'armarios'],
};

export function listarEquipamiento(valores) {
  return Object.entries(EQUIPAMIENTO).flatMap(([clave, nombres]) => {
    const n = valores?.[clave];
    return Number.isInteger(n) && n > 0 ? [n + ' ' + nombres[n === 1 ? 0 : 1]] : [];
  });
}
