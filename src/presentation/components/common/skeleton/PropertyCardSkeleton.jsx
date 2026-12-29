import { Skeleton, SkeletonArea } from './Skeleton';

// calca la tarjeta de propiedad del panel IMS
export const PropertyCardSkeleton = () => (
  <div className='bg-white rounded-lg overflow-hidden w-full max-w-[325px] h-[406px]'>
    <Skeleton className='w-full h-[178px] rounded-none' />
    <div className='p-4'>
      <Skeleton className='h-6 w-52 mx-auto mb-3' />
      <Skeleton className='h-4 w-full mb-2' />
      <Skeleton className='h-4 w-24 mb-3' />
      <div className='flex justify-between items-center'>
        <div className='flex gap-3'>
          <Skeleton className='h-8 w-9 rounded-lg' />
          <Skeleton className='h-8 w-9 rounded-lg' />
        </div>
        <Skeleton className='h-8 w-24 rounded-lg' />
      </div>
    </div>
  </div>
);

export const PropertyGridSkeleton = ({ cards = 6 }) => (
  <SkeletonArea label='Cargando propiedades'>
    <div className='grid grid-cols-1 justify-items-center gap-5 sm:grid-cols-2 lg:grid-cols-3'>
      {Array.from({ length: cards }).map((_, i) => (
        <PropertyCardSkeleton key={i} />
      ))}
    </div>
  </SkeletonArea>
);

export default PropertyGridSkeleton;
