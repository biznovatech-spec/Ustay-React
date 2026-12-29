import { describe, it, expect, afterEach } from 'vitest';
import i18n, { IDIOMAS, cambiarIdioma } from '@/i18n';
import es from '@/i18n/locales/es.json';
import en from '@/i18n/locales/en.json';
import pt from '@/i18n/locales/pt.json';

// recorre el diccionario y devuelve todas sus claves en forma "a.b.c"
const claves = (objeto, prefijo = '') =>
  Object.entries(objeto).flatMap(([clave, valor]) =>
    typeof valor === 'object' && valor !== null
      ? claves(valor, `${prefijo}${clave}.`)
      : [`${prefijo}${clave}`]
  );

// las variables {{...}} que usa cada texto
const variables = (objeto) =>
  claves(objeto).map((clave) => {
    const texto = clave.split('.').reduce((o, p) => o[p], objeto);
    return `${clave}:${(texto.match(/{{\w+}}/g) ?? []).sort()}`;
  });

describe('diccionarios', () => {
  afterEach(() => cambiarIdioma('es'));

  it('ingles y español tienen exactamente las mismas claves', () => {
    expect(claves(en).sort()).toEqual(claves(es).sort());
  });

  it('portugues tiene las mismas claves y variables que español', () => {
    expect(claves(pt).sort()).toEqual(claves(es).sort());
    expect(variables(pt).sort()).toEqual(variables(es).sort());
  });

  it('ninguna traduccion quedo vacia', () => {
    const vacias = [es, en, pt].flatMap((diccionario, i) =>
      claves(diccionario)
        .filter((clave) => !clave.split('.').reduce((o, p) => o[p], diccionario).trim())
        .map((clave) => `${IDIOMAS[i].codigo}:${clave}`)
    );
    expect(vacias).toEqual([]);
  });

  it('ningun texto en ingles quedo copiado del español', () => {
    // palabras que se escriben igual en los dos idiomas
    const permitidas = [
      'portada.numbers.0', // Viveaca
      'explore.Suite', // Suites
      'encuentra.tipo.Suite',
      'roles.2',
      'roles.4',
      'cabecera.home',
      'pie.correo',
      'seguridad.google',
      'idioma.es',
      'idioma.en',
      'idioma.enDetalle',
      'idioma.pt',
      'contacto.whatsapp',
      'favoritos.partner',
      // el nombre de la marca no se traduce
      'portada.numbers.0',
    ];
    const iguales = claves(es).filter((clave) => {
      const valor = (d) => clave.split('.').reduce((o, p) => o[p], d);
      return (
        // los valores del catalogo se comparan aparte: varios se escriben igual
        !clave.startsWith('catalogo.') &&
        !permitidas.includes(clave) &&
        /[a-záéíóúñ]{4,}/i.test(valor(es)) &&
        valor(es) === valor(en)
      );
    });
    expect(iguales).toEqual([]);
  });

  it('el catalogo de la base tiene su traduccion en los dos idiomas', () => {
    expect(claves(en.catalogo).sort()).toEqual(claves(es.catalogo).sort());
    expect(en.catalogo.tipo.Compartido).toBe('Shared');
    expect(en.catalogo.periodo.Mensual).toBe('Monthly');
  });

  it('cambiar de idioma devuelve el texto traducido', () => {
    expect(i18n.t('cabecera.favoritos')).toBe('Favoritos');
    cambiarIdioma('en');
    expect(i18n.t('cabecera.favoritos')).toBe('Favorites');
  });

  it('una region cae en su idioma base', () => {
    cambiarIdioma('en-US');
    expect(i18n.t('comun.guardar')).toBe('Save');
    cambiarIdioma('pt-BR');
    expect(i18n.t('comun.guardar')).toBe('Salvar');
    expect(document.documentElement.lang).toBe('pt');
  });

  it('las variables se rellenan en los dos idiomas', () => {
    expect(i18n.t('comun.rango', { desde: 1, hasta: 9, total: 175 })).toBe('1 - 9 de 175');
    cambiarIdioma('en');
    expect(i18n.t('comun.rango', { desde: 1, hasta: 9, total: 175 })).toBe('1 - 9 of 175');
  });
});
