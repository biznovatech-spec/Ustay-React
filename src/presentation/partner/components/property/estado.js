export function estadoPropiedad(valor) {
  // un numero o un nulo tumbaban la tarjeta entera al llamar a trim
  const v = String(valor ?? '').trim().toLowerCase();
  if (['aprobada', 'aprobado', 'verificada', 'verificado'].includes(v)) return 'Verificado';
  if (['pendiente', 'en revisión', 'en revision'].includes(v)) return 'Pendiente';
  if (['rechazado', 'rechazada'].includes(v)) return 'Rechazado';
  return ['', 'no verificado', 'no verificada'].includes(v) ? 'No verificado' : 'En consulta';
}
