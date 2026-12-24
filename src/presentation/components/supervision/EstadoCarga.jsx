import { Button } from '@/presentation/components/common/Button';
import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import { tp } from '@/i18n/panel';

export default function EstadoCarga({ consulta }) {
  if (consulta.cargando) return <SkeletonFilas label={tp('Cargando')} filas={4} />;
  if (consulta.error) return <p role="alert" className="flex flex-wrap items-center gap-3">{tp('No se pudo cargar.')}
    <Button size="sm" variant="outline" onClick={() => consulta.recargar()}>{tp('Reintentar')}</Button></p>;
  return null;
}
