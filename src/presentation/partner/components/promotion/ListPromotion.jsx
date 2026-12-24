import { useState } from 'react';
import Paginator from '@/presentation/components/common/Paginator';
import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import { useSaldoPuntos } from '@/presentation/hooks/useSaldoPuntos';
import PointsHeader from '../PointsHeader';
import SidebarRight from './SidebarRight';
import { PromotionFilters } from './PromotionFilters';
import { PromotionTable } from './PromotionTable';
import { usePromociones } from './usePromociones';
import { tp } from '@/i18n/panel';

export default function ListPromotion() {
  const { datos, paginacion, irAPagina, cargando, error, aplicar, filtros, recargar } = usePromociones();
  const saldo = useSaldoPuntos();
  const [modal, mostrar] = useState(null);
  const [aviso, avisar] = useState(null);
  function abrir(tipo, cuarto) {
    avisar(null);
    mostrar({ tipo, cuarto });
  }
  function completar({ message: mensaje, fecha_recarga, estado }) {
    const pendiente = estado === 'Pendiente';
    if (fecha_recarga && !pendiente) saldo.setUltimaRecarga(fecha_recarga);
    mostrar(null);
    avisar({ mensaje, pendiente });
    if (modal.tipo !== 'cancelar') saldo.recargar();
    if (modal.tipo !== 'recargar') recargar();
  }

  return <main className="mx-auto w-[var(--ims-ancho)] space-y-5 pb-16 text-tinta">
    <PointsHeader saldo={saldo} abrir={abrir} />
    {aviso && <p role="status" className={'rounded-2xl p-4 ' + (aviso.pendiente ? 'bg-papel text-teja-oscura' : 'bg-arena text-verde')}>{aviso.mensaje}</p>}
    <section className="ims-superficie overflow-hidden px-4 pb-4 sm:px-7">
      <PromotionFilters aplicar={aplicar} />
      {cargando ? <SkeletonFilas label={tp('Cargando anuncios')} filas={5} className="py-6" />
        : error ? <p role="alert" className="p-8 text-center">{tp('No se pudieron cargar tus anuncios.')} <button onClick={recargar} className="underline">{tp('Reintentar')}</button></p>
        : !datos?.cuartos.length ? <p className="p-10 text-center">{Object.keys(filtros).length ? tp('No hay anuncios con esos filtros.') : tp('Aún no tienes cuartos para promocionar.')}</p>
        : <>
          <PromotionTable cuartos={datos.cuartos} abrir={abrir} />
          <div className="overflow-x-auto"><Paginator paginacion={paginacion} onPageChange={irAPagina} /></div>
        </>}
    </section>
    {modal && <SidebarRight {...modal} saldo={saldo} cerrar={() => mostrar(null)} completar={completar} />}
  </main>;
}
