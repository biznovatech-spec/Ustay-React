import { Skeleton, SkeletonArea } from './Skeleton';

export function RoomDetailSkeleton() {
  return (
    <div className="room-page">
      <SkeletonArea label="Cargando el cuarto">
        <div className="room-back"><Skeleton className="h-5 w-36" /></div>
        <div className="room-gallery room-gallery-loading" data-count="4" aria-hidden="true">
          <div className="room-cover">
            <Skeleton className="room-shot absolute inset-0" />
          </div>
          <Skeleton className="room-shot" />
          <div className="room-price">
            <div className="room-price-top">
              <Skeleton className="h-10 w-36 max-w-full" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="room-price-summary">
              {[1, 2, 3].map(n => <Skeleton key={n} className="h-5 w-12" />)}
            </div>
            <Skeleton className="h-11 w-full !rounded-xl" />
          </div>
          <div className="room-thumbs">
            <Skeleton className="room-shot" />
            <Skeleton className="room-shot" />
          </div>
        </div>
        <div className="room-body" aria-hidden="true">
          <div className="space-y-5">
            <Skeleton className="h-8 w-52 max-w-full" />
            <div className="room-specs">
              {[1, 2, 3, 4].map(n => <Skeleton key={n} className="h-12 w-full" />)}
            </div>
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
          </div>
          <div className="room-host">
            <Skeleton className="h-24 w-24 !rounded-full" />
            <Skeleton className="mt-5 h-5 w-24" />
            <Skeleton className="mt-3 h-7 w-40 max-w-full" />
          </div>
        </div>
      </SkeletonArea>
    </div>
  );
}

export default RoomDetailSkeleton;
