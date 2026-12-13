import { useCallback } from 'react';
import { DateTime } from 'luxon';
import { fetchRecargas } from '@/infrastructure/services/room.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import { PointsHistorySkeleton } from '@/presentation/components/common/skeleton';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { CAPAS } from '@/shared/capas';

const POR_PAGINA = 8;

// la hora llega en UTC y se muestra en la de Lima
const enHoraDeLima = (fecha) =>
  DateTime.fromISO(fecha, { zone: 'utc' }).setZone('America/Lima').toFormat('dd/MM/yyyy hh:mm a');

// pide al servidor solo la pagina que se esta viendo
const RecargaHistorialModal = ({ visible, onClose }) => {
  const usuarioId = localStorage.getItem('userId');

  const consultar = useCallback(
    (parametros) => fetchRecargas(usuarioId, parametros),
    [usuarioId]
  );

  const { datos, paginacion, cargando, irAPagina } = usePaginado(consultar, {
    porPagina: POR_PAGINA,
    activo: Boolean(visible && usuarioId),
    desplazar: false,
  });

  if (!visible) return null;

  const recargas = datos?.recargas || [];

  return (
    <div className={`fixed inset-0 bg-black/70 flex items-center justify-center ${CAPAS.modal}`}>
      <div className="bg-white w-[90%] max-w-md rounded shadow-md">
        <div className="flex justify-between items-center border-b px-4 py-2">
          <h2 className="font-semibold text-base">Historial de Recargas</h2>
          <button onClick={onClose} className="text-xl" aria-label="Cerrar">
            ×
          </button>
        </div>

        {cargando ? (
          <div className="px-4">
            <PointsHistorySkeleton filas={4} />
          </div>
        ) : recargas.length === 0 ? (
          <p className="text-center text-gray-500 py-6">Aún no has recargado puntos.</p>
        ) : (
          <ul className="text-sm text-gray-700 divide-y px-4">
            {recargas.map((recarga) => (
              <li key={recarga.recarga_id} className="py-2">
                <div className="flex justify-between">
                  <span className="font-medium">S/. {recarga.monto_soles}</span>
                  <span className="text-xs text-gray-500">{enHoraDeLima(recarga.fecha_recarga)}</span>
                </div>
                <p className="text-xs text-gray-600">{recarga.puntos_obtenidos} puntos obtenidos</p>
              </li>
            ))}
          </ul>
        )}

        <div className="pb-3">
          <Paginator paginacion={paginacion} onPageChange={irAPagina} mostrarTotal={false} />
        </div>
      </div>
    </div>
  );
};

export default RecargaHistorialModal;
