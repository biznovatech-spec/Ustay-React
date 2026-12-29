import { useEffect, useMemo, useRef } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useParams } from 'react-router-dom';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { fecha } from '@/presentation/components/supervision/comun';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { consultarPlan } from '@/infrastructure/services/premium.service';
import PropertyHeader from '../components/PropertyHeader';
import Alquiler from '../components/premium/Alquiler';
import Calendario from '../components/premium/Calendario';
import Incidencias from '../components/premium/Incidencias';
import Inquilino, { NuevoInquilino } from '../components/premium/Inquilino';
import { Alquileres, Cobros, Cuartos, Inquilinos, TablaAlquileres } from '../components/premium/Listados';
import NuevoAlquiler from '../components/premium/NuevoAlquiler';
import Plan from '../components/premium/Plan';
import Reportes from '../components/premium/Reportes';
import Resumen from '../components/premium/Resumen';
import { Premium } from '../components/premium/contexto';
import '../dashboard.css';
import '../components/premium/premium.css';
import { tp } from '@/i18n/panel';

const SECCIONES = [
  ['', 'Resumen'], ['alquileres', 'Alquileres'], ['cobros', 'Cobros'], ['inquilinos', 'Inquilinos'], ['cuartos', 'Ocupación'],
  ['incidencias', 'Reparaciones'], ['calendario', 'Calendario'], ['reportes', 'Reportes'], ['plan', 'Mi plan'],
];

function HistorialCuarto() {
  const { id } = useParams();
  return <div className="premium-pila">
    <Link className="premium-enlace" to="/IMS/premium/cuartos">{tp('Todos los cuartos')}</Link>
    <h2 className="premium-titulo">{tp('Alquileres de este cuarto')}</h2>
    <TablaAlquileres filtros={{ cuarto: id }} vacio={tp('Todavía no tiene alquileres.')} />
    <h2 className="premium-titulo">{tp('Reparaciones de este cuarto')}</h2>
    <Incidencias cuarto={id} />
  </div>;
}

export default function PremiumContent() {
  const { datos: plan, recargar, ...consulta } = useConsulta(consultarPlan);
  const valor = useMemo(() => ({ plan, activo: Boolean(plan?.activo), recargar }), [plan, recargar]);
  const nav = useRef(null);
  const { pathname } = useLocation();
  // en el celular las secciones no caben: la abierta queda siempre a la vista
  useEffect(() => {
    const abierta = nav.current?.querySelector('[aria-current=page]');
    if (abierta) nav.current.scrollLeft = abierta.offsetLeft - nav.current.offsetLeft - 16;
  }, [pathname, plan]);
  const soloActivo = (pagina, volver) => (plan.activo ? pagina : <Navigate to={volver} replace />);

  return <main>
    <PropertyHeader title={tp('Partner Premium')} descripcion={tp('Tus inquilinos, sus alquileres y lo que falta cobrar.')} />
    <div className="ims-staff"><Premium.Provider value={valor}>
      {!plan ? <EstadoCarga consulta={{ ...consulta, recargar }} /> : plan.estado === 'sin_plan' ? <Plan /> : <>
        <nav ref={nav} className="premium-nav" aria-label={tp('Secciones de Premium')}>{SECCIONES.map(([ruta, texto]) =>
          <NavLink key={texto} end={!ruta} to={'/IMS/premium' + (ruta && '/' + ruta)}>{tp(texto)}</NavLink>)}</nav>
        {plan.estado === 'vencido' && <p className="premium-aviso premium-banda" role="status">{tp('Tu plan terminó el {{fecha}}. Puedes consultar y descargar todo, pero no hacer cambios.', { fecha: fecha(plan.hasta) })} <Link to="/IMS/premium/plan">{tp('Ver mi plan')}</Link></p>}
        <Routes>
          <Route index element={<Resumen />} />
          <Route path="alquileres" element={<Alquileres />} />
          <Route path="alquileres/nuevo" element={soloActivo(<NuevoAlquiler />, '/IMS/premium/alquileres')} />
          <Route path="alquileres/:id" element={<Alquiler />} />
          <Route path="cobros" element={<Cobros />} />
          <Route path="inquilinos" element={<Inquilinos />} />
          <Route path="inquilinos/nuevo" element={soloActivo(<NuevoInquilino />, '/IMS/premium/inquilinos')} />
          <Route path="inquilinos/:id" element={<Inquilino />} />
          <Route path="cuartos" element={<Cuartos />} />
          <Route path="cuartos/:id" element={<HistorialCuarto />} />
          <Route path="incidencias" element={<Incidencias />} />
          <Route path="calendario" element={<Calendario />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="plan" element={<Plan />} />
          <Route path="*" element={<Navigate to="/IMS/premium" replace />} />
        </Routes>
      </>}
    </Premium.Provider></div>
  </main>;
}
