import { Skeleton, SkeletonArea } from './Skeleton';

// calca el detalle de propiedad del panel IMS
export const PropertyDetailSkeleton = ({ label = 'Cargando propiedad' }) => (
  <SkeletonArea label={label}>
    <div className='max-w-6xl mx-auto pb-20'>
      <Skeleton className='h-8 w-96 mt-4' />
      <Skeleton className='w-full h-80 rounded-lg my-6' />

      <div className='grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6'>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className='bg-white p-4 rounded-lg shadow text-center'>
            <Skeleton className='h-4 w-24 mx-auto mb-2' />
            <Skeleton className='h-5 w-16 mx-auto' />
          </div>
        ))}
      </div>

      <div className='bg-white p-6 rounded-lg shadow mb-6'>
        <Skeleton className='h-6 w-36 mb-3' />
        <Skeleton className='h-4 w-full mb-2' />
        <Skeleton className='h-4 w-3/4' />
      </div>

      <div className='bg-white p-6 rounded-lg shadow mb-6'>
        <Skeleton className='h-6 w-28 mb-3' />
        <Skeleton className='w-full h-64 rounded-lg' />
      </div>

      <div className='bg-white p-6 rounded-lg shadow mb-6'>
        <Skeleton className='h-6 w-64 mb-3' />
        <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className='flex gap-4 bg-white'>
              <Skeleton className='w-48 h-32 rounded-lg' />
              <div className='flex-1 space-y-3 py-2'>
                <Skeleton className='h-5 w-3/4' />
                <Skeleton className='h-4 w-2/3' />
                <Skeleton className='h-4 w-20' />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </SkeletonArea>
);

export default PropertyDetailSkeleton;
