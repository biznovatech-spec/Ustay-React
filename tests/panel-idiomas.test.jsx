import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseSync } from 'vite';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import i18next, { cambiarIdioma } from '@/i18n';
import { cuantos, panelListo, tp } from '@/i18n/panel';
import en from '@/i18n/locales/panel/en.json';
import pt from '@/i18n/locales/panel/pt.json';

const RAIZ = resolve('src');
const andar = (carpeta) => readdirSync(carpeta, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? andar(`${carpeta}/${e.name}`) : /\.jsx?$/.test(e.name) ? [`${carpeta}/${e.name}`] : []);

// las condiciones legales se quedan en español hasta que alguien autorizado apruebe su traducción
const LEGALES = ['Autorización', 'Información del cuarto', 'Precio y servicios', 'Disponibilidad y convivencia', 'Gestión del anuncio'];
const esFrase = (s) => /[áéíóúñ¿]/.test(s) || /^[A-ZÁÉÍÓÚ][a-záéíóúñ]+( |$)/.test(s);
const esClase = (s) => /(^|\s)(bg|text|border|rounded|flex|grid|w|h|p|m[tb]?)-/.test(s);

// lo que pasa por tp() y cuantos(), y las constantes que se traducen al pintarlas
function frasesDe(archivo) {
  const frases = new Set();
  const ramas = (n) => {
    if (n?.type === 'Literal' && typeof n.value === 'string') frases.add(n.value);
    if (n?.type === 'ConditionalExpression') [n.consequent, n.alternate].forEach(ramas);
    if (n?.type === 'LogicalExpression') [n.left, n.right].forEach(ramas);
  };
  const ver = (n, dentro) => {
    if (Array.isArray(n)) return n.forEach((x) => ver(x, dentro));
    if (!n || typeof n !== 'object' || /^Import/.test(n.type ?? '')) return;
    if (n.type === 'CallExpression' && n.callee.name === 'tp') ramas(n.arguments[0]);
    if (n.type === 'CallExpression' && n.callee.name === 'cuantos') n.arguments.slice(1, 3).forEach(ramas);
    if (n.type === 'Literal' && typeof n.value === 'string' && !dentro && esFrase(n.value) && !esClase(n.value)
      && n.value.length < 90) frases.add(n.value);
    const sigue = dentro || /Function/.test(n.type ?? '') || n.type === 'JSXElement';
    for (const [clave, valor] of Object.entries(n)) {
      if (!(n.type === 'Property' && clave === 'key')) ver(valor, sigue);
    }
  };
  ver(parseSync(archivo, readFileSync(archivo, 'utf8'), { lang: 'jsx' }).program, false);
  return [...frases].filter((f) => f && !LEGALES.includes(f));
}

const variables = (s) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join();
const delPanel = andar(RAIZ).filter((f) => !f.includes('/i18n/') && readFileSync(f, 'utf8').includes("'@/i18n/panel'"));
const conConstantes = [...delPanel.filter((f) => !f.endsWith('App.jsx')),
  `${RAIZ}/shared/servicios.js`, `${RAIZ}/shared/busqueda.js`, ...andar(RAIZ).filter((f) => f.endsWith('/soporte.js'))];

describe('los paneles en otros idiomas', () => {
  beforeAll(panelListo);
  afterEach(() => cambiarIdioma('es'));

  it('encuentra las pantallas del panel', () => {
    expect(delPanel.length).toBeGreaterThan(50);
  });

  it.each([['inglés', en], ['portugués', pt]])('tiene en %s cada frase que se pinta', (_idioma, diccionario) => {
    const faltan = conConstantes.flatMap((archivo) => frasesDe(archivo)
      .filter((frase) => !diccionario[frase]).map((frase) => `${archivo.split('/').at(-1)}: ${frase}`));
    expect(faltan).toEqual([]);
  });

  it('conserva las variables de cada frase', () => {
    expect(Object.keys(en)).toEqual(Object.keys(pt));
    for (const diccionario of [en, pt]) {
      expect(Object.entries(diccionario).filter(([es, otra]) => variables(es) !== variables(otra))).toEqual([]);
    }
  });

  it('en español devuelve la misma frase y en los demás la traduce', async () => {
    expect(tp('Hola, {{nombre}}', { nombre: 'Lucía' })).toBe('Hola, Lucía');
    expect(cuantos(1, '{{n}} piso', '{{n}} pisos')).toBe('1 piso');
    await cambiarIdioma('en');
    expect(i18next.resolvedLanguage).toBe('en');
    expect(tp('Hola, {{nombre}}', { nombre: 'Lucía' })).toBe('Hi, Lucía');
    expect(cuantos(3, '{{n}} piso', '{{n}} pisos')).toBe('3 floors');
    await cambiarIdioma('pt');
    expect(tp('Guardar universidad')).toBe('Salvar universidade');
  });

  it('un valor que no conoce se muestra tal cual', async () => {
    await cambiarIdioma('en');
    expect(tp('Estado nuevo de la base')).toBe('Estado nuevo de la base');
    expect(tp(undefined)).toBeUndefined();
  });
});
