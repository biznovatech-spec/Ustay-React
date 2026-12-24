import { useTranslation } from 'react-i18next';
import { Skeleton, SkeletonArea } from './skeleton';

// mientras se baja una pantalla. Ocupa el alto entero para que el pie no salte cuando llega
export default function PaginaCargando() {
  const { t } = useTranslation();
  return <div className="mx-auto min-h-screen w-full max-w-5xl px-6 py-24">
    <SkeletonArea label={t('comun.cargando')}>
      <div className="grid gap-5">
        <Skeleton className="h-10 w-2/5" />
        <Skeleton className="h-5 w-3/5" />
        <Skeleton className="mt-4 h-72 w-full" />
      </div>
    </SkeletonArea>
  </div>;
}
