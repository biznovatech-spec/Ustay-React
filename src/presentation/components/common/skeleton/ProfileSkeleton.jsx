import { useTranslation } from 'react-i18next';
import { Skeleton, SkeletonArea } from './Skeleton';

const Tarjeta = ({ children }) => (
  <div className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm'>{children}</div>
);

const Fila = () => (
  <div className='flex items-start justify-between gap-4 border-b border-gray-200 py-4'>
    <div className='space-y-2'>
      <Skeleton className='h-4 w-32' />
      <Skeleton className='h-4 w-52' />
    </div>
    <Skeleton className='h-4 w-16' />
  </div>
);

// calca la pantalla de perfil: cabecera con avatar y las filas de datos
export const ProfileSkeleton = ({ filas = 4 }) => {
  const { t } = useTranslation();

  return (
  <SkeletonArea label={t('perfil.cargando')}>
    <div className='space-y-6'>
      <Tarjeta>
        <div className='flex items-center gap-4'>
          <Skeleton className='h-24 w-24 rounded-full' />
          <div className='flex-1 space-y-2'>
            <Skeleton className='h-6 w-56' />
            <Skeleton className='h-4 w-44' />
            <Skeleton className='h-5 w-24 rounded-full' />
          </div>
          <Skeleton className='h-4 w-24' />
        </div>
      </Tarjeta>

      <Tarjeta>
        <Skeleton className='mb-4 h-5 w-40' />
        {Array.from({ length: filas }).map((_, i) => (
          <Fila key={i} />
        ))}
      </Tarjeta>
    </div>
  </SkeletonArea>
  );
};

// lista de ajustes con interruptores
export const SettingsSkeleton = ({ filas = 4 }) => {
  const { t } = useTranslation();

  return (
  <SkeletonArea label={t('perfil.cargandoAjustes')}>
    <div className='rounded-xl border border-gray-200 bg-white p-6 shadow-sm'>
      <Skeleton className='mb-1 h-5 w-48' />
      <Skeleton className='mb-4 h-4 w-72' />
      {Array.from({ length: filas }).map((_, i) => (
        <div key={i} className='flex items-start justify-between gap-4 border-b border-gray-200 py-4 last:border-0'>
          <div className='space-y-2'>
            <Skeleton className='h-4 w-40' />
            <Skeleton className='h-3 w-64' />
          </div>
          <Skeleton className='h-6 w-11 rounded-full' />
        </div>
      ))}
    </div>
  </SkeletonArea>
  );
};

export default ProfileSkeleton;
