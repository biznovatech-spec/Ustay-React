import { Skeleton, SkeletonArea } from './Skeleton';

// calca la fila de tarjetas del carrusel de la portada
export const CarrouselSkeleton = ({ cards = 4 }) => (
  <SkeletonArea label='Cargando cuartos destacados'>
    <div className='relative max-w-7xl py-8'>
      <div className='flex gap-4 overflow-hidden'>
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className='rounded-lg shadow overflow-hidden bg-white shrink-0'
            style={{ width: '18rem' }}
          >
            <Skeleton className='h-64 w-full rounded-none' />
            <div className='p-4 space-y-3'>
              <Skeleton className='h-5 w-3/4' />
              <Skeleton className='h-4 w-2/3' />
              <div className='flex justify-between items-center pt-2'>
                <Skeleton className='h-5 w-20' />
                <Skeleton className='h-5 w-12' />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </SkeletonArea>
);

export default CarrouselSkeleton;
