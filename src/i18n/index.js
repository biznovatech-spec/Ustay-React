import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import DetectorDeIdioma from 'i18next-browser-languagedetector';

import es from './locales/es.json';
import en from './locales/en.json';

// la clave donde se guarda el idioma elegido en este navegador
export const CLAVE_IDIOMA = 'ustay:idioma';

export const IDIOMAS = [
  { codigo: 'es', nombre: 'Español', detalle: 'Perú' },
  { codigo: 'en', nombre: 'English', detalle: 'United States' },
];

i18next
  .use(DetectorDeIdioma)
  .use(initReactI18next)
  .init({
    resources: { es: { traduccion: es }, en: { traduccion: en } },
    defaultNS: 'traduccion',
    fallbackLng: 'es',
    supportedLngs: IDIOMAS.map(({ codigo }) => codigo),
    // es-PE y en-US caen en es y en, sin diccionarios por region
    load: 'languageOnly',
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: CLAVE_IDIOMA,
      caches: ['localStorage'],
    },
    interpolation: { escapeValue: false },
  });

// cambia el idioma y deja el html marcado para los lectores de pantalla
export const cambiarIdioma = (codigo) => {
  i18next.changeLanguage(codigo);
  document.documentElement.lang = codigo;
};

export default i18next;
