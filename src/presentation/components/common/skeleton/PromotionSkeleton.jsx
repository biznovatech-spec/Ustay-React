import { Skeleton, SkeletonArea } from './Skeleton';

const CABECERAS = [
  'Imagen', 'Nº', 'Piso', 'Estado', 'Promoción', 'Plan',
  'F. Inicial de Prom.', 'F. Final de Prom.', 'Días Restantes', 'Opciones',
];

// la tabla sola: al cambiar de pagina los puntos y los filtros ya estan en pantalla
export const PromotionTableSkeleton = ({ filas = 6 }) => (
  <SkeletonArea label='Cargando promociones'>
      <div className='relative overflow-x-auto'>
        <table className='w-full text-sm text-left border border-gray-200 rounded-md'>
          <thead className='bg-gray-100 text-gray-600'>
            <tr>
              {CABECERAS.map((h) => (
                <th key={h} className='px-4 py-2 whitespace-nowrap'>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className='bg-white'>
            {Array.from({ length: filas }).map((_, f) => (
              <tr key={f} className='border-t'>
                <td className='px-4 py-2'><Skeleton className='w-16 h-16 rounded-lg' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-8' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-6' /></td>
                <td className='px-4 py-2'><Skeleton className='h-5 w-20 rounded-full' /></td>
                <td className='px-4 py-2'><Skeleton className='h-5 w-20 rounded-full' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-16' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-20' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-20' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-16' /></td>
                <td className='px-4 py-2'>
                  <div className='flex items-center gap-3'>
                    <Skeleton className='h-5 w-5 rounded-lg' />
                    <Skeleton className='h-5 w-5 rounded-lg' />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
  </SkeletonArea>
);

// calca la pantalla de promociones: cabecera de puntos, filtros y tabla
export const PromotionSkeleton = ({ filas = 6, soloTabla = false }) =>
  soloTabla ? (
    <PromotionTableSkeleton filas={filas} />
  ) : (
  <SkeletonArea label='Cargando promociones'>
    <div className='mx-8 mt-10 mb-4'>
      <div className='bg-white border border-gray-200 rounded-md p-4 mb-6 flex flex-wrap gap-8 items-center justify-between'>
        <div className='space-y-2'>
          <Skeleton className='h-5 w-56' />
          <Skeleton className='h-7 w-40' />
          <Skeleton className='h-4 w-28' />
        </div>
        <div className='space-y-2'>
          <Skeleton className='h-4 w-36' />
          <Skeleton className='h-4 w-32' />
          <Skeleton className='h-4 w-32' />
        </div>
        <div className='space-y-2'>
          <Skeleton className='h-9 w-36' />
          <Skeleton className='h-4 w-40' />
        </div>
      </div>

      <div className='flex flex-wrap gap-4 mb-6 items-end'>
        {['Propiedad', 'Piso', 'Cuartos', 'Promoción'].map((f) => (
          <div key={f}>
            <Skeleton className='h-4 w-20 mb-1' />
            <Skeleton className='h-8 w-40' />
          </div>
        ))}
        <div className='ml-auto'>
          <Skeleton className='h-8 w-24' />
        </div>
      </div>

      <div className='relative overflow-x-auto'>
        <table className='w-full text-sm text-left border border-gray-200 rounded-md'>
          <thead className='bg-gray-100 text-gray-600'>
            <tr>
              {CABECERAS.map((h) => (
                <th key={h} className='px-4 py-2 whitespace-nowrap'>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className='bg-white'>
            {Array.from({ length: filas }).map((_, f) => (
              <tr key={f} className='border-t'>
                <td className='px-4 py-2'><Skeleton className='w-16 h-16 rounded-lg' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-8' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-6' /></td>
                <td className='px-4 py-2'><Skeleton className='h-5 w-20 rounded-full' /></td>
                <td className='px-4 py-2'><Skeleton className='h-5 w-20 rounded-full' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-16' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-20' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-20' /></td>
                <td className='px-4 py-2'><Skeleton className='h-4 w-16' /></td>
                <td className='px-4 py-2'>
                  <div className='flex items-center gap-3'>
                    <Skeleton className='h-5 w-5 rounded-lg' />
                    <Skeleton className='h-5 w-5 rounded-lg' />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </SkeletonArea>
);

// lista del historial de puntos dentro del modal
export const PointsHistorySkeleton = ({ filas = 4 }) => (
  <SkeletonArea label='Cargando historial'>
    <div className='space-y-3 py-2'>
      {Array.from({ length: filas }).map((_, i) => (
        <div key={i} className='flex items-center justify-between border-b border-gray-100 pb-2'>
          <div className='space-y-2'>
            <Skeleton className='h-4 w-40' />
            <Skeleton className='h-3 w-28' />
          </div>
          <Skeleton className='h-4 w-16' />
        </div>
      ))}
    </div>
  </SkeletonArea>
);

export default PromotionSkeleton;
