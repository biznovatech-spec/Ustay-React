import { useState } from 'react';
import { activarPromocion, cancelarPromocion } from '@/infrastructure/services/puntos.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import PointsHeader from '../../components/PointsHeader';
import SidebarRight from './SidebarRight';
import ConfirmModal from '../ConfirmModal';
import HistoryModal from '../HistoryModal';
import Alert from '@/presentation/components/common/Alert';
import { PromotionSkeleton } from '@/presentation/components/common/skeleton';
import { PromotionFilters } from './PromotionFilters';
import { PromotionTable } from './PromotionTable';
import { usePromociones } from './usePromociones';

const ListPromotion = () => {
  const {
    visibles,
    cargando,
    paginacion,
    irAPagina,
    filtros,
    opciones,
    cambiarFiltro,
    aplicarFiltros,
    recargar,
  } = usePromociones();

  const [aviso, setAviso] = useState(null);
  const [cuartoElegido, setCuartoElegido] = useState(null);
  const [panelVisible, setPanelVisible] = useState(false);
  const [cuartoACancelar, setCuartoACancelar] = useState(null);
  const [cuartoHistorial, setCuartoHistorial] = useState(null);

  const abrirPanel = (cuarto) => {
    setCuartoElegido(cuarto);
    setPanelVisible(true);
  };

  const activar = async (planId) => {
    try {
      await activarPromocion({
        usuario_id: localStorage.getItem('userId'),
        cuarto_id: cuartoElegido.cuarto_id,
        plan_id: planId,
      });
      setPanelVisible(false);
      await recargar();
      setAviso({ mensaje: 'Promoción activada', tipo: 'success' });
    } catch (error) {
      setAviso({ mensaje: error.message || 'Error al activar la promoción', tipo: 'error' });
    }
  };

  const cancelar = async () => {
    const promocionId = cuartoACancelar?.promocion?.promocion_id;
    if (!promocionId) {
      return setAviso({ mensaje: 'No se encontró la promoción para cancelar.', tipo: 'error' });
    }

    try {
      await cancelarPromocion(promocionId);
      setCuartoACancelar(null);
      await recargar();
      setAviso({ mensaje: 'Promoción cancelada', tipo: 'success' });
    } catch (error) {
      setAviso({ mensaje: error.message || 'Error al cancelar la promoción', tipo: 'error' });
    }
  };

  return (
    <div className="mx-8 mt-10 mb-4">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}

      <SidebarRight
        visible={panelVisible}
        room={cuartoElegido}
        onClose={() => setPanelVisible(false)}
        onActivate={activar}
      />

      <PointsHeader />

      <PromotionFilters
        opciones={opciones}
        filtros={filtros}
        onCambio={cambiarFiltro}
        onFiltrar={aplicarFiltros}
      />

      {cargando ? (
        <PromotionSkeleton filas={6} soloTabla />
      ) : visibles.length === 0 ? (
        <div className="text-center py-4">Aún no tienes cuartos para promocionar</div>
      ) : (
        <PromotionTable
          cuartos={visibles}
          onActivar={abrirPanel}
          onCancelar={setCuartoACancelar}
          onHistorial={(cuarto) => setCuartoHistorial(cuarto.cuarto_id)}
        />
      )}

      <ConfirmModal
        visible={Boolean(cuartoACancelar)}
        onClose={() => setCuartoACancelar(null)}
        onConfirm={cancelar}
        title="¿Seguro que deseas cancelar el plan que tienes activo?"
        confirmText="Finalizar plan"
        cancelText="Cancelar"
      />

      <HistoryModal
        visible={Boolean(cuartoHistorial)}
        onClose={() => setCuartoHistorial(null)}
        cuartoId={cuartoHistorial}
      />

      <Paginator paginacion={paginacion} onPageChange={irAPagina} />
    </div>
  );
};

export default ListPromotion;
