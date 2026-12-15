import { useState } from 'react';
import Paginator from '@/presentation/components/common/Paginator';
import { useSaldoPuntos } from '@/presentation/hooks/useSaldoPuntos';
import PointsHeader from '../PointsHeader';
import SidebarRight from './SidebarRight';
import { PromotionFilters } from './PromotionFilters';
import { PromotionTable } from './PromotionTable';
import { usePromociones } from './usePromociones';

export default function ListPromotion() {
  const { datos, paginacion, irAPagina, cargando, error, aplicar, filtros, recargar } = usePromociones();
  const saldo = useSaldoPuntos();
  const [modal, mostrar] = useState(null);
  const [aviso, avisar] = useState('');
  function abrir(tipo, cuarto) {
    avisar('');
    mostrar({ tipo, cuarto });
  }
  function completar({ message: mensaje, fecha_recarga }) {
    if (fecha_recarga) saldo.setUltimaRecarga(fecha_recarga);
    mostrar(null);
    avisar(mensaje);
    if (modal.tipo !== 'cancelar') saldo.recargar();
    if (modal.tipo !== 'recargar') recargar();
  }

  return <main className="mx-auto w-[min(1180px,100%-48px)] space-y-5 py-8 text-[#211f1c]">
    <PointsHeader saldo={saldo} abrir={abrir} />
    {aviso && <p role="status" className="rounded-2xl bg-[#eaf5ee] p-4 text-[#216137]">{aviso}</p>}
    <section className="overflow-hidden rounded-[22px] border border-[#eae8e5] bg-white px-4 pb-4 shadow-[0_12px_42px_#36281a0d] sm:px-7">
      <PromotionFilters aplicar={aplicar} />
      {cargando ? <p role="status" className="p-10 text-center">Cargando anuncios…</p>
        : error ? <p role="alert" className="p-8 text-center">No se pudieron cargar tus anuncios. <button onClick={recargar} className="underline">Reintentar</button></p>
        : !datos?.cuartos.length ? <p className="p-10 text-center">{Object.keys(filtros).length ? 'No hay anuncios con esos filtros.' : 'Aún no tienes cuartos para promocionar.'}</p>
        : <>
          <PromotionTable cuartos={datos.cuartos} abrir={abrir} />
          <div className="overflow-x-auto"><Paginator paginacion={paginacion} onPageChange={irAPagina} /></div>
        </>}
    </section>
    {modal && <SidebarRight {...modal} saldo={saldo} cerrar={() => mostrar(null)} completar={completar} />}
  </main>;
}
