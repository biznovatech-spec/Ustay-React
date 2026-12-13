import { Skeleton, SkeletonArea } from './Skeleton';

const Bloque = ({ children, className = '' }) => (
  <div className={`bg-white rounded-lg p-6 mb-2 ${className}`}>{children}</div>
);

// calca el detalle de cuarto: galeria, ficha, specs, servicios, mapa, reglas y panel lateral
export const RoomDetailSkeleton = () => (
  <SkeletonArea label='Cargando el cuarto'>
    <div className='flex gap-2 mb-8 h-108'>
      <div className='flex flex-row w-full'>
        <div className='flex justify-center w-full'>
          <Skeleton className='w-full h-108 rounded-none' />
        </div>
      </div>
    </div>

    <div className='flex justify-between mx-12'>
      <div className='max-w-4xl mx-auto px-4 py-8 w-full'>
        <div className='bg-white rounded-lg p-2 mb-2'>
          <div className='flex items-center gap-2 mb-4'>
            <Skeleton className='h-4 w-14' />
            <Skeleton className='h-4 w-16' />
            <Skeleton className='h-4 w-56' />
          </div>
          <div className='my-4 space-y-4'>
            <Skeleton className='h-8 w-2/3' />
            <div className='flex flex-row justify-between'>
              <Skeleton className='h-4 w-72' />
              <Skeleton className='h-4 w-12' />
            </div>
            <hr className='text-gray-300' />
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-4/5' />
          </div>
        </div>

        <div className='grid grid-cols-4 gap-4 mb-2'>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className='text-center p-4 bg-white rounded-lg'>
              <Skeleton className='h-4 w-20 mx-auto mb-2' />
              <Skeleton className='h-5 w-14 mx-auto' />
            </div>
          ))}
        </div>

        <Bloque className='flex gap-4'>
          <div className='flex gap-8'>
            <Skeleton className='h-6 w-32' />
            <span className='block w-[1px] h-full bg-gray-300'></span>
          </div>
          <div className='flex-1 space-y-2'>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className='h-4 w-48' />
            ))}
          </div>
        </Bloque>

        <Bloque className='flex gap-4'>
          <div className='flex gap-8'>
            <Skeleton className='h-6 w-24' />
            <span className='block w-[1px] h-full bg-gray-300'></span>
          </div>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full'>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className='flex items-center gap-2'>
                <Skeleton className='w-8 h-8 rounded-full' />
                <Skeleton className='h-4 flex-1' />
              </div>
            ))}
          </div>
        </Bloque>

        <Bloque>
          <Skeleton className='h-6 w-28 mb-4' />
          <Skeleton className='h-64 w-full rounded-lg' />
        </Bloque>

        <Bloque className='mb-8'>
          <Skeleton className='h-6 w-44 mb-4' />
          <div className='space-y-2'>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className='flex items-center gap-2'>
                <span className='w-2 h-2 bg-gray-300 rounded-full'></span>
                <Skeleton className='h-4 w-72' />
              </div>
            ))}
          </div>
        </Bloque>
      </div>

      <div className='bg-white h-fit w-72'>
        <div className='bg-secondary p-4'>
          <Skeleton className='h-9 w-40 bg-white/30' />
          <Skeleton className='h-10 w-full mt-2 bg-white/30' />
          <Skeleton className='h-10 w-full mt-2 bg-white/30' />
        </div>
        <div className='flex flex-col w-full my-2 p-4 space-y-2'>
          <div className='space-y-2 mx-3'>
            <div className='flex items-center gap-1'>
              <Skeleton className='w-5 h-5 rounded-full' />
              <Skeleton className='h-4 w-32' />
            </div>
            <Skeleton className='h-8 w-full' />
          </div>
        </div>
        <div className='flex items-center justify-center p-5 bg-gray-100 gap-5'>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className='w-5 h-5 rounded-full' />
          ))}
        </div>
        <div className='flex py-5 justify-around gap-4 items-center'>
          <Skeleton className='h-4 w-20' />
          <Skeleton className='h-3 w-20' />
        </div>
      </div>
    </div>

    <div className='mx-37'>
      <Skeleton className='h-8 w-72 mb-6' />
      <div className='grid grid-cols-1 md:grid-cols-2 gap-16'>
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className='flex gap-4 bg-white'>
            <Skeleton className='w-56 h-40 rounded-none' />
            <div className='flex-1 py-4 pr-4 space-y-3'>
              <Skeleton className='h-5 w-3/4' />
              <Skeleton className='h-4 w-2/3' />
              <Skeleton className='h-4 w-24' />
              <div className='flex gap-2'>
                {Array.from({ length: 4 }).map((_, j) => (
                  <Skeleton key={j} className='w-8 h-8 rounded-full' />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </SkeletonArea>
);

export default RoomDetailSkeleton;
