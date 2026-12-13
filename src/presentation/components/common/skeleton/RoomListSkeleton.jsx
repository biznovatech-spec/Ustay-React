import { Skeleton, SkeletonArea } from './Skeleton';
import { RoomCardSkeleton } from './RoomCardSkeleton';

// la reja de tarjetas sola: al cambiar de pagina los filtros ya estan en pantalla
export const RejillaCuartosSkeleton = ({ cards = 9 }) => (
  <SkeletonArea label='Cargando habitaciones'>
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6'>
      {Array.from({ length: cards }).map((_, i) => (
        <RoomCardSkeleton key={i} />
      ))}
    </div>
  </SkeletonArea>
);

// misma reja que RoomList: filtros a la izquierda, barra de orden y 9 tarjetas
export const RoomListSkeleton = ({ cards = 9, soloTarjetas = false }) => {
  if (soloTarjetas) return <RejillaCuartosSkeleton cards={cards} />;

  return (
    <SkeletonArea label='Cargando habitaciones'>
      <div className='flex flex-col lg:flex-row gap-8 px-4 md:px-8 lg:px-32'>
        <aside className='w-full lg:w-64 lg:flex-shrink-0'>
          <Skeleton className='h-7 w-52 mb-4' />
          <Skeleton className='h-5 w-24 mb-6' />
          {['Tipos', 'Precios', 'Periodo', 'Zona'].map((grupo) => (
            <div key={grupo} className='mb-6'>
              <Skeleton className='h-5 w-24 mb-3' />
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className='h-4 w-36 mb-2' />
              ))}
            </div>
          ))}
        </aside>

        <div className='flex-1'>
          <div className='flex justify-between mb-4'>
            <div className='flex flex-col gap-4'>
              <Skeleton className='h-6 w-32' />
              <div className='flex flex-wrap items-center gap-2'>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className='h-8 w-28 rounded-full' />
                ))}
              </div>
            </div>
            <div className='flex flex-col gap-4 items-end'>
              <div className='flex items-center gap-6'>
                <Skeleton className='h-7 w-7 rounded-sm' />
                <Skeleton className='h-7 w-7 rounded-sm' />
                <Skeleton className='h-7 w-28 rounded-sm' />
              </div>
              <Skeleton className='h-5 w-5 rounded-full' />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6'>
            {Array.from({ length: cards }).map((_, i) => (
              <RoomCardSkeleton key={i} />
            ))}
          </div>

          <div className='flex justify-center mt-8 gap-2'>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className='h-8 w-8' />
            ))}
          </div>
        </div>
      </div>
    </SkeletonArea>
  );
};

export default RoomListSkeleton;
