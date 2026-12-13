import i18n from '@/i18n';

// los valores cerrados que guarda la base (tipo, periodo, servicio) tienen
// traduccion propia; cualquier valor nuevo se muestra tal cual viene
export const traducirCatalogo = (grupo, valor) => {
  if (!valor) return '';
  return i18n.t(`catalogo.${grupo}.${valor}`, { defaultValue: valor });
};

export const traducirTipo = (valor) => traducirCatalogo('tipo', valor);
export const traducirPeriodo = (valor) => traducirCatalogo('periodo', valor);
export const traducirServicio = (valor) => traducirCatalogo('servicio', valor);
