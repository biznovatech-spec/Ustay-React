import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import DetectorDeIdioma from 'i18next-browser-languagedetector';

import es from './locales/es.json';
import en from './locales/en.json';
import pt from './locales/pt.json';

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

i18next
  .use(DetectorDeIdioma)
  .use(initReactI18next)
  .init({
    resources: { es: { traduccion: es }, en: { traduccion: en }, pt: { traduccion: pt } },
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

export const cambiarIdioma = (codigo) => {
  i18next.changeLanguage(codigo);
};

// la region con la que se escriben las fechas en el idioma activo
export const regionActiva = () =>
  IDIOMAS.find(({ codigo }) => codigo === i18next.resolvedLanguage)?.region ?? 'es-PE';

export default i18next;
