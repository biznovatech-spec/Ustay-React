import i18n from '@/i18n';

export const EQUIPAMIENTO = ['camas', 'camarotes', 'sillas', 'mesas', 'escritorios', 'lavadoras', 'armarios'];

export function listarEquipamiento(valores) {
  return EQUIPAMIENTO.filter((clave) => Number.isInteger(valores?.[clave]) && valores[clave] > 0)
    .map((clave) => i18n.t('equipo.' + clave, { count: valores[clave] }));
}
