import { Skeleton, SkeletonArea } from './Skeleton';

// barra del header mientras se resuelve la sesion: deja el mismo hueco que el menu real
export const HeaderNavSkeleton = () => (
  <div className='flex items-center gap-4' role='status' aria-busy='true'>
    <Skeleton className='h-10 w-80 rounded-full' />
    <Skeleton className='h-4 w-24' />
    <Skeleton className='h-9 w-9 rounded-full' />
    <span className='sr-only'>Cargando sesion</span>
  </div>
);

// portada: hero a sangre, buscador y fila de tarjetas
export const HomeSkeleton = () => (
  <SkeletonArea label='Cargando portada'>
    <div className='px-4 md:px-8 lg:px-32'>
      <div className='mt-8 flex flex-col items-center gap-4'>
        <Skeleton className='h-10 w-2/3 max-w-2xl' />
        <Skeleton className='h-10 w-1/2 max-w-xl' />
        <Skeleton className='h-4 w-3/4 max-w-3xl' />
        <Skeleton className='h-4 w-2/3 max-w-2xl' />
        <Skeleton className='h-10 w-40 rounded-full mt-2' />
      </div>
      <Skeleton className='w-full h-96 mt-8 rounded-lg' />

      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mt-12'>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className='bg-white border border-gray-200'>
            <Skeleton className='w-full h-56 rounded-none' />
            <div className='p-4 space-y-3'>
              <Skeleton className='h-5 w-2/3' />
              <Skeleton className='h-4 w-5/6' />
            </div>
          </div>
        ))}
      </div>
    </div>
  </SkeletonArea>
);

export default HomeSkeleton;
