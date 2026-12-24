export default function EstadoCarga({ consulta }) {
  if (consulta.cargando) return <p role="status">Cargando…</p>;
  if (consulta.error) return <button className="underline" onClick={() => consulta.recargar()}>No se pudo cargar. Reintentar</button>;
  return null;
}
