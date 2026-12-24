// las fechas se muestran siempre en formato peruano corto
export const formatearFecha = (valor) => {
  if (!valor) return '-';
  const fecha = valor instanceof Date ? valor : new Date(valor);
  if (Number.isNaN(fecha.getTime())) return '-';
  return fecha.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

// el dia que es en Peru, como lo espera el servidor: AAAA-MM-DD
export const diaDePeru = (fecha) => fecha.toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
export const haceDias = (dias) => diaDePeru(new Date(Date.now() - dias * 86400000));

// cuantos dias faltan para una fecha, sin bajar de cero
export const diasRestantes = (fechaFin) => {
  if (!fechaFin) return '-';
  const dias = Math.ceil((new Date(fechaFin).getTime() - Date.now()) / 86400000);
  return `${Math.max(dias, 0)} días`;
};

// un instante de la base como dia del calendario peruano: 12 de noviembre de 2026
export const diaLargo = (valor, region = 'es-PE') =>
  new Date(valor).toLocaleDateString(region, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Lima' });

const TRAMOS = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];

// hace 2 horas, hace 3 dias. Lo de menos de un minuto es «ahora»
export const haceCuanto = (valor, region = 'es-PE', ahora = Date.now()) => {
  const segundos = (ahora - new Date(valor).getTime()) / 1000;
  if (!Number.isFinite(segundos)) return '';
  const [unidad, dura] = TRAMOS.find(([, s]) => segundos >= s) ?? [];
  return unidad
    ? new Intl.RelativeTimeFormat(region).format(-Math.floor(segundos / dura), unidad)
    : new Intl.RelativeTimeFormat(region, { numeric: 'auto' }).format(0, 'second');
};

// en una lista basta la hora si es de hoy, y el dia si es de antes
export const momentoCorto = (valor, region = 'es-PE', ahora = new Date()) => {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return '';
  const zona = { timeZone: 'America/Lima' };
  const dia = diaDePeru(fecha), hoy = diaDePeru(ahora);
  if (dia === hoy) return fecha.toLocaleTimeString(region, { hour: 'numeric', minute: '2-digit', ...zona });
  return fecha.toLocaleDateString(region, { day: 'numeric', month: 'short', ...(dia.slice(0, 4) !== hoy.slice(0, 4) && { year: 'numeric' }), ...zona });
};
