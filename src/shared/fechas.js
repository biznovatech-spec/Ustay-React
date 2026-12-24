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
