import { Skeleton } from './Skeleton';

// calca la RoomCard publica: foto, precio encima, titulo, direccion y servicios
export const RoomCardSkeleton = () => (
  <div className='bg-white border border-gray-200 shadow-lg w-full'>
    <div className='relative h-56 overflow-hidden'>
      <Skeleton className='w-full h-full rounded-none' />
    </div>
    <div className='absolute mt-[-32px] mx-2'>
      <Skeleton className='h-6 w-28 bg-gray-300' />
    </div>
    <div className='p-4'>
      <Skeleton className='h-5 w-2/3 mb-2' />
      <Skeleton className='h-4 w-5/6 mb-4' />
      <div className='flex flex-wrap items-center justify-between'>
        <Skeleton className='h-4 w-10' />
        <div className='flex gap-2'>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className='w-8 h-8 rounded-full' />
          ))}
        </div>
      </div>
    </div>
  </div>
);

export default RoomCardSkeleton;
