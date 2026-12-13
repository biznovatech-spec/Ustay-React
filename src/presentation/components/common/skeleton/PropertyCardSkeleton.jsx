import { Skeleton, SkeletonArea } from './Skeleton';

// calca la tarjeta de propiedad del panel IMS
export const PropertyCardSkeleton = () => (
  <div className='bg-white rounded-lg overflow-hidden w-80 min-w-[20rem] max-w-[20rem] m-auto mb-4'>
    <Skeleton className='w-full h-40 rounded-none' />
    <div className='p-4'>
      <Skeleton className='h-6 w-52 mx-auto mb-3' />
      <Skeleton className='h-4 w-full mb-2' />
      <Skeleton className='h-4 w-24 mb-3' />
      <div className='flex justify-between items-center'>
        <div className='flex gap-3'>
          <Skeleton className='h-8 w-9 rounded' />
          <Skeleton className='h-8 w-9 rounded' />
        </div>
        <Skeleton className='h-8 w-24 rounded' />
      </div>
    </div>
  </div>
);

export const PropertyGridSkeleton = ({ cards = 6 }) => (
  <SkeletonArea label='Cargando propiedades'>
    <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 justify-items-center mt-8'>
      {Array.from({ length: cards }).map((_, i) => (
        <PropertyCardSkeleton key={i} />
      ))}
    </div>
  </SkeletonArea>
);

export default PropertyGridSkeleton;
