import { simbolo } from './moneda';

// los radios y monedas que reconoce la plataforma
export const RADIOS = [500, 1000, 3000];
export const MONEDAS = ['PEN', 'USD'];
export const LARGO_TEXTO = 500;

// en el panel, que esta en español, los tipos se nombran como en una frase
const EN_FRASE = { Simple: 'Cuarto simple', Compartido: 'Cuarto compartido' };
export const nombreDeTipo = (tipo) => EN_FRASE[tipo] || tipo;

export const distancia = (metros) =>
  metros >= 1000 ? `${Number((metros / 1000).toFixed(1))} km` : `${metros} m`;

// los centimos solo se escriben cuando los hay
export const importe = (precio, moneda) => {
  const valor = Number(precio) || 0;
  const cifra = valor.toLocaleString('es-PE', {
    minimumFractionDigits: Number.isInteger(valor) ? 0 : 2, maximumFractionDigits: 2,
  });
  return `${simbolo(moneda)} ${cifra}`;
};

// una fecha sin hora es un dia del calendario: leida como instante saldria el dia anterior en Peru
export const diaCompleto = (fecha, region) =>
  new Date(`${fecha}T00:00:00Z`).toLocaleDateString(region, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// de hoy a dos años, que es lo que admite el servidor
export const limitesDeMudanza = (ahora = new Date()) => {
  const hoy = ahora.toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
  return { desde: hoy, hasta: Number(hoy.slice(0, 4)) + 2 + hoy.slice(4) };
};
