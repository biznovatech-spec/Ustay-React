import { Skeleton, SkeletonArea } from './Skeleton';

// calca las tarjetas de testimonios: foto de fondo, avatar encima, nombre, cargo y texto
export const TestimonialCardSkeleton = () => (
  <div className='bg-white rounded-2xl overflow-hidden shadow-md relative mx-auto w-80'>
    <Skeleton className='w-full h-48 rounded-none' />
    <div className='absolute top-44 left-1/2 transform -translate-x-1/2'>
      <Skeleton className='w-16 h-16 rounded-full border-4 border-white' />
    </div>
    <div className='bg-white rounded-2xl px-4 pt-12 pb-6 text-center mt-6 mx-2 shadow-sm'>
      <Skeleton className='h-6 w-40 mx-auto' />
      <Skeleton className='h-4 w-20 mx-auto mt-2' />
      <div className='mt-3 space-y-2'>
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-11/12 mx-auto' />
        <Skeleton className='h-4 w-3/4 mx-auto' />
      </div>
    </div>
  </div>
);

export const TestimonialsSkeleton = ({ cards = 3 }) => (
  <SkeletonArea label='Cargando testimonios'>
    <div className='flex gap-8 justify-center overflow-hidden'>
      {Array.from({ length: cards }).map((_, i) => (
        <TestimonialCardSkeleton key={i} />
      ))}
    </div>
  </SkeletonArea>
);

export default TestimonialsSkeleton;
