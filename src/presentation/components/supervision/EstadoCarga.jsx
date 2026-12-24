import { Button } from '@/presentation/components/common/Button';

export default function EstadoCarga({ consulta }) {
  if (consulta.cargando) return <p role="status">Cargando…</p>;
  if (consulta.error) return <p role="alert" className="flex flex-wrap items-center gap-3">No se pudo cargar.
    <Button size="sm" variant="outline" onClick={() => consulta.recargar()}>Reintentar</Button></p>;
  return null;
}
