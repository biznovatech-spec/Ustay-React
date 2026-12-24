import i18next from './index';

// Los textos de los paneles usan su frase en español como clave: el código se lee tal cual y
// quien trabaja en español no baja ningún diccionario. Las traducciones están en locales/panel.
// `tp('Hola, {{nombre}}', { nombre })`. Una prueba avisa si a una frase le falta traducción.
export const tp = (frase, datos) =>
  frase && i18next.t(frase, { ...datos, ns: 'panel', keySeparator: false, nsSeparator: false });

// `{{n}}` es la cantidad: cuantos(3, '{{n}} piso', '{{n}} pisos')
export const cuantos = (n, uno, varios, datos) => tp(Number(n) === 1 ? uno : varios, { n, ...datos });

// el panel espera su diccionario; al cambiar de idioma, i18next trae también el nuevo
export const panelListo = () => i18next.loadNamespaces('panel');
