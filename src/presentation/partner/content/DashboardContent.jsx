import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaHouse, FaStar } from 'react-icons/fa6';
import { FiHome, FiColumns, FiBarChart2 } from 'react-icons/fi';
import { PiBuildings, PiDoorOpen } from 'react-icons/pi';
import { fetchDashboard } from '@/infrastructure/services/partner.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import equipo from '@/presentation/assets/img/IMS-logo.webp';

const precio = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const porPagina = 5;
const secciones = [['contador', 'Contador'], ['ranking', 'Ranking'], ['disponibilidad', 'Disponibilidad']];
const accesos = [['property', 'Mis propiedades'], ['room', 'Mis cuartos'], ['promotion', 'Promociones']];

function Presentacion() {
  return <div className="overflow-hidden bg-gradient-to-b from-secondary via-secondary to-[#060b14] text-white">
    <div className="relative mx-auto flex max-w-[1440px] items-center justify-between gap-6 pl-4 sm:pl-12">
      <div className="max-w-3xl py-8 pr-4 md:py-10">
        <h1 className="flex items-center gap-3 text-3xl font-medium"><FaHouse size={19} /> Dashboard</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">Consulta la disponibilidad de tus alojamientos y descubre cuáles reciben más reseñas. Filtra por tipo y estado para comparar tus anuncios.</p>
        <p className="mt-5 text-xs font-semibold">Principal</p>
      </div>
      <img className="hidden w-[27%] max-w-[350px] self-end md:block" alt="" src={equipo} />
    </div>
  </div>;
}

function Menu() {
  const [activo, setActivo] = useState('contador');
  return <nav aria-label="Secciones del dashboard" className="flex flex-wrap gap-1 rounded-lg bg-white p-3 lg:sticky lg:top-5 lg:flex-col lg:gap-0 lg:p-5">
    {secciones.map(([id, titulo]) => <a key={id} href={'#' + id} onClick={() => setActivo(id)}
      aria-current={activo === id ? 'location' : undefined}
      className="border-b-2 border-slate-200 px-3 py-2.5 text-sm hover:bg-gray-50 aria-[current]:border-secondary aria-[current]:font-bold lg:border-b-0 lg:border-l-2 lg:px-5">{titulo}</a>)}
    {accesos.map(([ruta, titulo]) => <Link key={ruta} to={'/IMS/' + ruta} className="border-b-2 border-slate-200 px-3 py-2.5 text-sm hover:border-secondary hover:bg-gray-50 lg:border-b-0 lg:border-l-2 lg:px-5">{titulo}</Link>)}
  </nav>;
}

function Contador({ propiedades, cuartos }) {
  const minis = cuartos.filter(c => c.tipo_cuarto_id === 4).length;
  const tarjetas = [
    ['Propiedades', propiedades, FiHome, 'bg-blue-500', 'property'],
    ['Minidepartamentos', minis, PiBuildings, 'bg-[#ff7557]', 'room'],
    ['Cuartos', cuartos.length - minis, PiDoorOpen, 'bg-amber-400', 'room'],
  ];
  return <section id="contador" className="scroll-mt-5 rounded-lg bg-white p-4 sm:p-5">
    <h2 className="mb-4 flex items-center gap-3 text-xl font-bold"><FiColumns /> Contador</h2>
    <div className="grid gap-3 sm:grid-cols-3 lg:gap-5">
      {tarjetas.map(([titulo, valor, Icono, color, ruta]) =>
        <Link key={titulo} to={'/IMS/' + ruta} className="rounded-md bg-secondary p-4 text-white shadow-md transition hover:bg-slate-800 sm:py-5 xl:px-5">
          <div className="flex items-center justify-between gap-1 text-sm font-bold xl:text-base">{titulo}<span className={'size-3 shrink-0 rounded-full ' + color} /></div>
          <div className="mt-3 flex items-center justify-between text-4xl font-medium">{valor}<Icono size={34} aria-hidden /></div>
        </Link>)}
    </div>
  </section>;
}

function Porcentaje({ cantidad, total }) {
  const valor = total ? cantidad * 100 / total : 0;
  const color = valor >= 50 ? '#16a34a' : valor >= 20 ? '#f59e0b' : '#f05252';
  return <span title={cantidad + ' de ' + total + ' reseñas'} className="inline-grid size-11 place-items-center rounded-full"
    style={{ background: 'conic-gradient(' + color + ' ' + valor + '%, #edf0f3 0)' }}>
    <span className="grid size-9 place-items-center rounded-full bg-white text-[11px] font-bold">{total ? Math.round(valor) + '%' : '—'}</span>
  </span>;
}

function Ranking({ cuartos }) {
  const [tipo, setTipo] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(1);
  const tipos = [...new Set(cuartos.map(c => c.tipo).filter(Boolean))];
  const filas = cuartos.filter(c => (!tipo || c.tipo === tipo) && (!estado || String(c.disponibilidad) === estado));
  const total = filas.reduce((suma, c) => suma + c.resenas, 0);
  const selector = 'min-w-0 max-w-full cursor-pointer rounded-md border border-gray-200 bg-white px-2 py-2 text-sm font-medium';
  return <section id="ranking" className="min-w-0 scroll-mt-5 rounded-lg bg-white p-4 sm:p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold">Ranking</h2>
      <div className="flex min-w-0 flex-wrap gap-2">
        <select aria-label="Tipo" className={selector} value={tipo} onChange={e => { setTipo(e.target.value); setPagina(1); }}>
          <option value="">Tipo</option>
          {tipos.map(t => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Estado" className={selector} value={estado} onChange={e => { setEstado(e.target.value); setPagina(1); }}>
          <option value="">Estado</option><option value="1">Disponible</option><option value="0">No disponible</option>
        </select>
      </div>
    </div>
    {filas.length ? <>
      <table className="w-full table-fixed text-left text-sm">
        <thead className="hidden border-b border-gray-200 md:table-header-group">
          <tr>{['Título','Precio','Reseñas','Vistas únicas','Estado','Porcentaje'].map((nombre, i) =>
            <th key={nombre} className={['w-[25%]','w-[15%]','w-[15%]','w-[13%]','w-[20%]','w-[12%] text-right'][i] + ' pb-3 font-semibold'}>{nombre}</th>)}</tr>
        </thead>
        <tbody className="block md:table-row-group">
          {filas.slice((pagina - 1) * porPagina, pagina * porPagina).map(c =>
            <tr key={c.cuarto_id} className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-slate-100 py-3 last:border-0 hover:bg-gray-50 md:table-row">
              <td className="col-span-2 break-words pr-3 font-semibold"><Link className="hover:underline" to={'/IMS/room/' + c.cuarto_id}>{c.nombre}</Link></td>
              <td>S/ {precio.format(c.precio)}<span className="block text-xs text-gray-500">{c.periodo}</span></td>
              <td className="text-right md:text-left">
                {c.resenas ? <span className="inline-flex items-center gap-1" title="Valoración media y cantidad de reseñas">{c.promedio}<FaStar className="text-orange-500" size={12} /><span className="text-xs text-gray-500">({c.resenas})</span></span> : 'Sin reseñas'}
              </td>
              <td><span className="md:sr-only">Vistas únicas · </span>{c.vistas ?? 0}</td>
              <td><span className={'inline-block rounded-full px-2.5 py-1 text-xs font-semibold ' + (c.disponibilidad === 1 ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800')}>{c.disponibilidad === 1 ? 'Disponible' : 'No disponible'}</span></td>
              <td className="py-1.5 text-right"><Porcentaje cantidad={c.resenas} total={total} /></td>
            </tr>)}
        </tbody>
      </table>
      <p className="mt-3 text-xs leading-5 text-gray-600">La estrella muestra la valoración media sobre 5. El porcentaje indica la parte de las reseñas del grupo filtrado que recibió cada anuncio.</p>
      <Paginator paginacion={{ pagina, porPagina, total: filas.length, totalPaginas: Math.ceil(filas.length / porPagina) }} onPageChange={setPagina} />
    </> : <div className="py-8 text-center text-sm">
      {cuartos.length ? <><p>No hay anuncios con estos filtros.</p><button className="mt-3 font-bold underline" onClick={() => { setTipo(''); setEstado(''); setPagina(1); }}>Limpiar filtros</button></> :
        <p>Aún no tienes anuncios. <Link to="/IMS/room" className="font-bold underline">Ir a Cuartos</Link></p>}
    </div>}
  </section>;
}

function Disponibilidad({ cuartos }) {
  const libres = cuartos.filter(c => c.disponibilidad === 1).length;
  const porcentaje = cuartos.length ? 100 * libres / cuartos.length : 0;
  return <section id="disponibilidad" className="scroll-mt-5 rounded-lg bg-white p-5">
    <h2 className="flex items-center gap-2 text-lg font-bold"><FiBarChart2 /> Disponibilidad general</h2>
    <div className="my-4 flex flex-wrap justify-between gap-2 text-sm"><span>{libres} disponibles</span><span>{cuartos.length - libres} no disponibles</span></div>
    <div className={'h-3 overflow-hidden rounded-full ' + (cuartos.length ? 'bg-amber-300' : 'bg-gray-100')}>
      <div className="h-full bg-green-500" style={{ width: porcentaje + '%' }} />
    </div>
  </section>;
}

export default function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(false);
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    let vigente = true;
    fetchDashboard().then(res => { if (vigente) setDatos(res); })
      .catch(() => { if (vigente) setError(true); });
    return () => { vigente = false; };
  }, [intento]);

  return <main className="min-h-screen bg-[#f8f8f8] text-secondary">
    <Presentacion />
    <div className="mx-auto grid max-w-7xl items-start gap-5 px-4 py-6 sm:px-8 lg:grid-cols-[230px_1fr] lg:gap-9 lg:py-10">
      {datos ? <>
        <Menu />
        <div className="min-w-0 space-y-4">
          <Contador {...datos} />
          <p className="rounded-lg bg-white p-5"><strong>Vistas únicas de anuncios</strong> · {datos.cuartos.reduce((total, cuarto) => total + (cuarto.vistas ?? 0), 0)}</p>
          <Ranking cuartos={datos.cuartos} />
          <Disponibilidad cuartos={datos.cuartos} />
        </div>
      </> : <div className="col-span-full rounded-lg bg-white p-8 text-center" role="status">
        {error ? <>No se pudo cargar el dashboard. <button type="button" className="font-bold underline" onClick={() => { setError(false); setIntento(i => i + 1); }}>Reintentar</button></> : 'Cargando dashboard…'}
      </div>}
    </div>
  </main>;
}
