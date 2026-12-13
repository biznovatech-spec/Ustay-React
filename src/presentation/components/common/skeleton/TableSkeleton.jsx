import { Skeleton, SkeletonArea } from './Skeleton';

// anchos variados para que las filas no se vean clonadas
const ANCHOS = ['w-40', 'w-28', 'w-32', 'w-24', 'w-36'];

// tabla generica: mismas columnas y alto de fila que la tabla con datos
export const TableSkeleton = ({
  columnas = [],
  filas = 5,
  conMiniatura = false,
  acciones = 0,
  label = 'Cargando tabla',
}) => (
  <SkeletonArea label={label}>
    <div className='overflow-x-auto'>
      <table className='w-full'>
        <thead>
          <tr className='text-sm text-gray-600'>
            {columnas.map((col) => (
              <th key={col} className='py-2 px-4 text-left font-medium'>
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: filas }).map((_, f) => (
            <tr key={f}>
              {columnas.map((col, c) => (
                <td key={col} className='py-2 px-4'>
                  {conMiniatura && c === 0 ? (
                    <Skeleton className='w-16 h-16 rounded' />
                  ) : acciones && c === columnas.length - 1 ? (
                    <div className='flex gap-4'>
                      {Array.from({ length: acciones }).map((_, a) => (
                        <Skeleton key={a} className='w-8 h-8 rounded' />
                      ))}
                    </div>
                  ) : (
                    <Skeleton className={`h-4 ${ANCHOS[(c + f) % ANCHOS.length]}`} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </SkeletonArea>
);

export default TableSkeleton;
