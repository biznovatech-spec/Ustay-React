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

  return <main className="mx-auto max-w-7xl space-y-5 px-4 py-7 text-secondary sm:px-8">
    <PointsHeader saldo={saldo} abrir={abrir} />
    {aviso && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-emerald-800">{aviso}</p>}
    <section className="overflow-hidden rounded-lg border border-gray-200 border-t-[7px] border-t-secondary bg-white px-3 pb-3 shadow-sm sm:px-6">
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
