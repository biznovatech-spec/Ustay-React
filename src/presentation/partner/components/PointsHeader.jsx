import { useState } from 'react';
import { FiCreditCard, FiHelpCircle, FiList } from 'react-icons/fi';
import { fetchPlanesPromocion } from '@/infrastructure/services/puntos.service';

const boton = 'inline-flex items-center justify-center gap-3 rounded-md border border-secondary px-4 py-2 text-xs font-bold uppercase transition hover:bg-secondary hover:text-white';

export default function PointsHeader({ saldo, abrir }) {
  const [ayuda, mostrar] = useState('');
  const [planes, guardar] = useState('');
  async function consultarPlanes() {
    mostrar(ayuda === 'planes' ? '' : 'planes');
    if (ayuda === 'planes') return;
    try {
      const datos = await fetchPlanesPromocion();
      guardar(datos.planes.map(p => p.nombre + ' · ' + p.duracion_dias + ' días por ' + p.costo_puntos + ' pts').join('   /   ') || 'Sin planes disponibles.');
    } catch {
      guardar('No se pudieron consultar los planes. Inténtalo de nuevo.');
    }
  }
  return <section className="overflow-hidden rounded-lg border border-gray-200 bg-white text-sm shadow-sm">
    <h2 className="flex items-center justify-center gap-3 bg-secondary py-3 text-base font-semibold text-white"><FiCreditCard />Sistema de Puntos de Viveaca</h2>
    <div className="grid items-center gap-5 p-5 sm:grid-cols-2 lg:grid-cols-[auto_1fr_auto] lg:gap-7 lg:px-6">
      <div className="flex flex-col gap-4 lg:border-r lg:border-gray-200 lg:pr-7">
        {saldo.error ? <button onClick={saldo.recargar}>Reintentar saldo</button> :
          <p>Tus puntos <strong className="ml-2 text-lg">{saldo.cargando ? '…' : saldo.puntos}</strong> ptos.</p>}
        <button className={boton} onClick={() => abrir('recargas')}>Ver historial <FiList size={16} /></button>
      </div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3 sm:order-last sm:col-span-2 lg:order-none lg:col-span-1">
        <div className="space-y-1.5">
          <h3 className="text-xs font-bold uppercase tracking-wide">Costo de créditos</h3>
          <p>S/ 15.00 = <strong>30 ptos.</strong></p><p>S/ 5.00 = <strong>10 ptos.</strong></p>
        </div>
        <div className="space-y-2 text-xs font-medium text-gray-600">
          <button className="flex items-center gap-2 hover:underline" aria-expanded={ayuda === 'uso'} onClick={() => mostrar(ayuda === 'uso' ? '' : 'uso')}><FiHelpCircle />¿Para qué sirven los créditos?</button>
          <button className="flex items-center gap-2 hover:underline" aria-expanded={ayuda === 'planes'} onClick={consultarPlanes}><FiHelpCircle />¿Qué planes hay?</button>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <p>Depositar</p>
        <button className={boton + ' bg-slate-50'} onClick={() => abrir('recargar')}>Deposite aquí <FiCreditCard size={16} /></button>
        <p className="text-xs text-gray-600">Último depósito · {saldo.ultimaRecarga ? new Date(saldo.ultimaRecarga).toLocaleDateString('es-PE', { timeZone: 'America/Lima' }) : '—'}</p>
      </div>
    </div>
    {ayuda && <p role="status" className="border-t border-gray-100 bg-slate-50 px-6 py-3">{ayuda === 'planes' ? planes || 'Consultando planes…' : 'Usa tus puntos para destacar un cuarto o renovar su promoción desde la columna Opciones.'}</p>}
  </section>;
}
