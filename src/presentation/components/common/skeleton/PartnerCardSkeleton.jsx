import { Skeleton, SkeletonArea } from './Skeleton';

// calca la tarjeta de cuarto del panel IMS: foto, nombre, tipo, precio, periodo y botones
export const PartnerRoomCardSkeleton = () => (
  <div className='bg-white shadow-sm overflow-hidden w-80 min-w-[20rem] max-w-[20rem] m-auto mb-4'>
    <Skeleton className='w-full h-40 rounded-none' />
    <div className='p-4'>
      <Skeleton className='h-6 w-48 mx-auto mb-3' />
      <Skeleton className='h-4 w-32 mb-2' />
      <Skeleton className='h-4 w-28 mb-2' />
      <Skeleton className='h-4 w-36 mb-3' />
      <div className='flex gap-2 justify-between items-center'>
        <div className='flex gap-3'>
          <Skeleton className='h-8 w-9 rounded' />
          <Skeleton className='h-8 w-9 rounded' />
        </div>
        <Skeleton className='h-5 w-24' />
      </div>
    </div>
  </div>
);

// reja de tarjetas del panel, igual que cuando hay cuartos
export const PartnerRoomGridSkeleton = ({ cards = 6 }) => (
  <SkeletonArea label='Cargando cuartos'>
    <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-8'>
      {Array.from({ length: cards }).map((_, i) => (
        <PartnerRoomCardSkeleton key={i} />
      ))}
    </div>
  </SkeletonArea>
);

export default PartnerRoomGridSkeleton;
