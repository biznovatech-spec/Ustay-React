import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import DetectorDeIdioma from 'i18next-browser-languagedetector';

// la clave donde se guarda el idioma elegido en este navegador
export const CLAVE_IDIOMA = 'ustay:idioma';

export const IDIOMAS = [
  { codigo: 'es', nombre: 'Español', detalle: 'Perú', region: 'es-PE' },
  { codigo: 'en', nombre: 'English', detalle: 'United States', region: 'en-US' },
  { codigo: 'pt', nombre: 'Português', detalle: 'Brasil', region: 'pt-BR' },
];

// el html queda marcado para los lectores de pantalla, tambien al arrancar
i18next.on('languageChanged', () => {
  document.documentElement.lang = i18next.resolvedLanguage;
});

// en español la frase del panel es su propia clave: no hay nada que bajar
const delPanel = (codigo) => (codigo === 'es' ? Promise.resolve({ default: {} }) : import(`./locales/panel/${codigo}.json`));

// cada idioma es un archivo aparte: baja el que se usa y el español, que es el respaldo
const diccionarios = {
  type: 'backend',
  read: (codigo, espacio, listo) => (espacio === 'panel' ? delPanel(codigo) : import(`./locales/${codigo}.json`)).then((modulo) => listo(null, modulo.default), (error) => listo(error, null)),
};

// se resuelve cuando ya hay textos que mostrar
export const idiomaListo = i18next
  .use(DetectorDeIdioma)
  .use(diccionarios)
  .use(initReactI18next)
  .init({
    ns: 'traduccion',
    defaultNS: 'traduccion',
    fallbackLng: 'es',
    supportedLngs: IDIOMAS.map(({ codigo }) => codigo),
    // es-PE, en-US y pt-BR caen en es, en y pt, sin diccionarios por region
    load: 'languageOnly',
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: CLAVE_IDIOMA,
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
  });

export const cambiarIdioma = (codigo) => i18next.changeLanguage(codigo);

// la region con la que se escriben las fechas en el idioma activo
export const regionActiva = () =>
  IDIOMAS.find(({ codigo }) => codigo === i18next.resolvedLanguage)?.region ?? 'es-PE';

export default i18next;
