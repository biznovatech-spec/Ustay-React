import { Skeleton, SkeletonArea } from './Skeleton';

// calca la tabla de comparacion: foto, las filas de datos y el mapa
const FILAS = 10;

export const CompareSkeleton = ({ columnas = 2 }) => (
  <SkeletonArea label="Cargando comparación">
    <div className="mx-auto max-w-6xl">
      <Skeleton className="mb-6 h-8 w-56" />
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <table className="w-full border-collapse">
          <tbody>
            {Array.from({ length: FILAS }).map((_, i) => (
              <tr key={i} className={i % 2 ? 'bg-gray-50' : 'bg-white'}>
                <th className="w-44 px-4 py-3 text-right">
                  <Skeleton className="ml-auto h-4 w-24" />
                </th>
                {Array.from({ length: columnas }).map((_, c) => (
                  <td key={c} className="px-4 py-3">
                    {i === 0 ? (
                      <Skeleton className="h-40 w-full rounded-lg" />
                    ) : (
                      <Skeleton className="h-4 w-3/4" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </SkeletonArea>
);

export default CompareSkeleton;
