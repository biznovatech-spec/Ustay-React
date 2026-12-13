import { useCallback } from 'react';
import { getHistorialPromocionByCuarto } from '@/infrastructure/services/puntos.service';
import { formatearFecha } from '@/shared/fechas';
import { Paginator } from '@/presentation/components/common/Paginator';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { CAPAS } from '@/shared/capas';

const POR_PAGINA = 8;
const COLUMNAS = ['Plan', 'F. Inicial de Prom.', 'F. Final de Prom.', 'Puntos'];

const HistoryModal = ({ visible, onClose, cuartoId }) => {
  const consultar = useCallback(
    (parametros) => getHistorialPromocionByCuarto(cuartoId, parametros),
    [cuartoId]
  );

  const { datos, paginacion, cargando, irAPagina } = usePaginado(consultar, {
    porPagina: POR_PAGINA,
    activo: Boolean(visible && cuartoId),
    desplazar: false,
  });

  if (!visible) return null;

  const historial = datos?.historial || [];

  return (
    <div className={`fixed inset-0 bg-black/80 flex justify-center items-center ${CAPAS.modal}`}>
      <div className="bg-white rounded shadow-lg w-[90%] max-w-lg">
        <div className="flex justify-between items-center px-4 py-3 border-b">
          <h2 className="text-lg font-semibold">HISTORIAL</h2>
          <button onClick={onClose} className="text-xl" aria-label="Cerrar">
            ×
          </button>
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              {COLUMNAS.map((columna) => (
                <th key={columna} className="px-4 py-2">
                  {columna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {historial.map((fila, i) => (
              <tr key={`${fila.fecha_inicio}-${i}`} className="border-t">
                <td className="px-4 py-2">{fila.nombre_plan}</td>
                <td className="px-4 py-2">{formatearFecha(fila.fecha_inicio)}</td>
                <td className="px-4 py-2">{formatearFecha(fila.fecha_fin)}</td>
                <td className="px-4 py-2">{fila.puntos_utilizados} ptos.</td>
              </tr>
            ))}
            {!cargando && historial.length === 0 && (
              <tr>
                <td colSpan={COLUMNAS.length} className="text-center text-gray-500 py-4">
                  Sin historial.
                </td>
              </tr>
            )}
            {cargando && (
              <tr>
                <td colSpan={COLUMNAS.length} className="text-center text-gray-500 py-4">
                  Cargando...
                </td>
              </tr>
            )}
          </tbody>
        </table>

        <div className="pb-3">
          <Paginator paginacion={paginacion} onPageChange={irAPagina} mostrarTotal={false} />
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
