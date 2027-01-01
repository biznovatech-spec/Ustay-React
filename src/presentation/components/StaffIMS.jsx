import { useCallback, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ImsHeader from '@/presentation/partner/components/Header';
import PropertyHeader from '@/presentation/partner/components/PropertyHeader';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Button } from '@/presentation/components/common/Button';
import Inspecciones from './profile/Inspecciones';
import PartnerRequests from './profile/PartnerRequests';
import ResumenAdmin from './ResumenAdmin';
import AdminUniversidades from './geo/AdminUniversidades';
import ComisionesDirectas from './pagos/ComisionesDirectas';
import CrecimientoAdmin from './crecimiento/CrecimientoAdmin';
import EstadoCarga from './supervision/EstadoCarga';
import Estado from './supervision/Estado';
import Propiedades from './supervision/Propiedades';
import Usuarios from './supervision/Usuarios';
import Puntos from './supervision/Puntos';
import Recargas from './supervision/Recargas';
import Premium from './supervision/Premium';
import { Anuncios, Auditoria, Historial, Partners } from './supervision/listados';
import Reservas from './supervision/Reservas';
import TextosLegales from './supervision/TextosLegales';
import Testimonios from './supervision/Testimonios';
import { acceso, campo, momento } from './supervision/comun';
import { tp } from '@/i18n/panel';

const admin = '/ims/admin';
// ruta, titulo, para que sirve y grupo del menu
const navAdmin = [
  ['resumen', 'Resumen', 'Lo que falta atender y cómo está Viveaca hoy.'],
  ['crecimiento', 'Crecimiento', 'Qué buscan los estudiantes y dónde falta oferta.'],
  ['reservas', 'Reservas', 'En qué va cada reserva y su acuerdo. Las responde el partner desde el chat.'],
  ['usuarios', 'Usuarios', 'Todas las cuentas, con su rol. Desde aquí también se suspenden y se reactivan.', 'Personas'],
  ['partners', 'Partners', 'Propietarios registrados, con sus propiedades y su saldo de puntos.', 'Personas'],
  ['solicitudes', 'Solicitudes de partner', 'Revisa los datos y documentos antes de aprobar.', 'Personas'],
  ['propiedades', 'Propiedades', 'Las que esperan inspección salen primero. Puedes elegir quién las revisa o dejarlas abiertas.', 'Catálogo'],
  ['nombres', 'Cambios de nombre', 'Compara el nombre anterior con el nuevo y decide. Lo demás lo revisa un inspector.', 'Catálogo'],
  ['anuncios', 'Anuncios', 'Cuartos destacados, con su plan y sus fechas.', 'Catálogo'],
  ['universidades', 'Universidades', 'Sedes, accesos y tiempos de traslado.', 'Catálogo'],
  ['testimonios', 'Testimonios', 'Los que salen en la portada. Ocultar uno no lo borra.', 'Catálogo'],
  ['puntos', 'Puntos', 'Ajusta el saldo de un partner y revisa los ajustes anteriores.', 'Pagos'],
  ['comisiones', 'Comisiones', 'Revisa los pagos mensuales de los partners y su historial.', 'Pagos'],
  ['recargas', 'Recargas', 'Acredita una recarga solo cuando compruebes que el pago llegó. Los puntos se suman en ese momento. Si acreditaste una por error, anúlala: los puntos se van y queda el motivo.', 'Pagos'],
  ['premium', 'Premium', 'Activa o termina el plan de un partner. Hoy se hace a mano, después de comprobar el pago.', 'Pagos'],
  ['reportes', 'Reportes', 'Comentarios que otras personas reportaron.', 'Revisión'],
  ['reclamaciones', 'Reclamaciones', 'El libro de reclamaciones y lo que se hizo en cada caso.', 'Revisión'],
  ['legales', 'Textos legales', 'Qué versión está vigente y cuántas personas la aceptaron.', 'Revisión'],
  ['auditoria', 'Auditoría', 'Quién hizo cada cambio y cuándo.', 'Revisión'],
];
const ADMINISTRACION = 'Administración', INSPECCION = 'Inspección';
const navInspector = [
  ['pendientes', 'Propiedades pendientes', 'Revisa cada propiedad y registra tu decisión.'],
  ['historial', 'Mi historial', 'Los informes que has registrado.'],
];
function Reportes() {
  const consultar = useCallback(pag => api.get('/participacion/reportes' + consultaDe(pag), acceso), []);
  const consulta = usePaginado(consultar);
  const [estado, setEstado] = useState({});
  async function resolver(id, retirar) {
    if (estado.ocupado) return;
    setEstado({ ocupado: true });
    try {
      await api.put('/participacion/reportes/' + id, { retirar }, acceso);
      await consulta.recargar();
      setEstado({ aviso: retirar ? tp('Comentario retirado.') : tp('Comentario conservado.') });
    } catch (e) { setEstado({ error: e.message }); }
  }
  if (consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  return <section className="space-y-4">
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert">{estado.error}</p>}
    {!consulta.datos?.items.length && <p>{tp('No hay reportes pendientes.')}</p>}
    {consulta.datos?.items.map(item => <article key={item.reporte_id} className="space-y-2 p-6">
      <h3 className="font-semibold">{item.propiedad || tp('Propiedad {{n}}', { n: item.propiedad_id })}</h3>
      <p className="break-words"><strong>{tp('Comentario')}</strong> · {item.comentario}</p>
      <p className="break-words"><strong>{tp('Motivo')}</strong> · {item.motivo}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={estado.ocupado} onClick={() => resolver(item.reporte_id, false)}>{tp('Conservar')}</Button>
        <Button disabled={estado.ocupado} onClick={() => resolver(item.reporte_id, true)}>{tp('Retirar comentario')}</Button>
      </div>
    </article>)}
    <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
  </section>;
}

const estadosReclamacion = ['Recibida', 'En revisión', 'Respondida', 'Cerrada'];
const datosReclamacion = {
  categoria: 'Tipo', nombre: 'Nombre', documento: 'Documento', numero: 'Número de documento', domicilio: 'Domicilio',
  correo: 'Correo', telefono: 'Teléfono', apoderado: 'Apoderado', bien: 'Reclama por', monto: 'Monto',
  referencia: 'Referencia', asunto: 'Asunto', mensaje: 'Detalle', pedido: 'Solución solicitada',
};

function Reclamacion({ solicitud, volver }) {
  const consultar = useCallback(() => api.get(admin + '/reclamaciones/' + solicitud, acceso), [solicitud]);
  const consulta = usePaginado(consultar);
  const [estado, setEstado] = useState({});
  async function actuar(e) {
    e.preventDefault();
    if (estado.ocupado) return;
    const d = new FormData(e.currentTarget);
    setEstado({ ocupado: true });
    try {
      await api.post(admin + '/reclamaciones/' + solicitud + '/actuaciones', { estado: d.get('estado'), nota: d.get('nota') }, acceso);
      await consulta.recargar();
      setEstado({ aviso: tp('Actuación registrada.') });
    } catch (error) { setEstado({ error: error.message }); }
  }
  if (!consulta.datos || consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  const { reclamacion, actuaciones } = consulta.datos;
  return <section className="space-y-5">
    <button type="button" className="underline" onClick={volver}>{tp('Volver a la lista')}</button>
    <h2 className="break-all text-xl font-bold">{reclamacion.numero}</h2>
    <p className="text-sm text-slate-600">{momento(reclamacion.fecha)} · {tp(reclamacion.estado)}</p>
    <dl className="ims-superficie grid gap-4 p-5 sm:grid-cols-2">
      {Object.entries(datosReclamacion).filter(([clave]) => reclamacion.datos[clave]).map(([clave, etiqueta]) =>
        <div key={clave} className={['mensaje', 'pedido'].includes(clave) ? 'sm:col-span-2' : undefined}>
          <dt className="text-sm text-slate-600">{tp(etiqueta)}</dt>
          <dd className="whitespace-pre-wrap break-words">{clave === 'categoria' ? tp(reclamacion.datos[clave]) : String(reclamacion.datos[clave])}</dd>
        </div>)}
    </dl>
    <h3 className="text-lg font-bold">{tp('Historial de actuaciones')}</h3>
    {!actuaciones.length && <p>{tp('Todavía no hay actuaciones.')}</p>}
    <ol className="space-y-3">{actuaciones.map(a => <li key={a.actuacion_id} className="ims-superficie p-4">
      <p className="text-sm text-slate-600">{momento(a.fecha)} · {a.administrador || tp('Cuenta eliminada')} · {a.estado_anterior === a.estado_nuevo ? tp(a.estado_nuevo) : tp(a.estado_anterior) + ' → ' + tp(a.estado_nuevo)}</p>
      <p className="mt-1 whitespace-pre-wrap break-words">{a.nota}</p>
    </li>)}</ol>
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {reclamacion.estado !== 'Cerrada' && <form onSubmit={actuar} className="ims-superficie grid gap-3 p-5">
      <label className="grid gap-1 text-sm font-semibold">{tp('Estado')}<select className={campo} name="estado" defaultValue={reclamacion.estado}>
        {estadosReclamacion.slice(estadosReclamacion.indexOf(reclamacion.estado)).map(e => <option key={e} value={e}>{tp(e)}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm font-semibold">{tp('Qué se hizo')}<textarea className={campo} name="nota" rows={3} maxLength={2000} required /></label>
      <p className="text-sm text-slate-600">{tp('Queda en el historial con tu nombre. La respuesta a la persona se envía aparte.')}</p>
      {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
      <Button type="submit" className="justify-self-start" disabled={estado.ocupado}>{tp('Registrar actuación')}</Button>
    </form>}
  </section>;
}

function Reclamaciones() {
  const [filtros, filtrar] = useState({});
  const [abierta, abrir] = useState(null);
  const consultar = useCallback(p => api.get(admin + '/reclamaciones' + consultaDe(p), acceso), []);
  const consulta = usePaginado(consultar, { parametros: filtros, activo: !abierta });
  if (abierta) return <Reclamacion solicitud={abierta} volver={() => abrir(null)} />;
  return <section className="space-y-4">
    <form className="flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); filtrar(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <label className="grid gap-1 text-sm font-semibold">{tp('Buscar')}<input className={campo} name="buscar" type="search" maxLength={120} placeholder={tp('Constancia, nombre o correo')} defaultValue={filtros.buscar} /></label>
      <label className="grid gap-1 text-sm font-semibold">{tp('Estado')}<select className={campo} name="estado" defaultValue={filtros.estado}>
        <option value="">{tp('Todos')}</option>{estadosReclamacion.map(e => <option key={e} value={e}>{tp(e)}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm font-semibold">{tp('Tipo')}<select className={campo} name="categoria" defaultValue={filtros.categoria}>
        <option value="">{tp('Todos')}</option><option value="Reclamo">{tp('Reclamo')}</option><option value="Queja">{tp('Queja')}</option>
      </select></label>
      <Button type="submit">{tp('Filtrar')}</Button>
    </form>
    <EstadoCarga consulta={consulta} />
    {!consulta.cargando && !consulta.error && <>
      {!consulta.datos?.items.length && <p role="status">{tp('No hay reclamaciones con esos filtros.')}</p>}
      {consulta.datos?.items.map(item => <article key={item.solicitud} className="flex flex-wrap items-center gap-4 p-6">
        <div className="min-w-0 flex-1 basis-60">
          <h3 className="break-words font-semibold">{item.asunto}</h3>
          <p className="break-words text-sm text-slate-600">{tp(item.categoria)} · {item.nombre} · {momento(item.fecha)}</p>
        </div>
        <Estado valor={item.estado} />
        <Button variant="outline" aria-label={tp('Abrir {{numero}}', { numero: item.numero })} onClick={() => abrir(item.solicitud)}>{tp('Abrir')}</Button>
      </article>)}
      <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
    </>}
  </section>;
}

export default function StaffIMS({ esAdmin }) {
  const base = esAdmin ? '/IMS/admin' : '/IMS/inspector';
  const nav = esAdmin ? navAdmin : navInspector;
  const seccion = useLocation().pathname.split('/')[3];
  const [, titulo, descripcion] = nav.find(([ruta]) => ruta === seccion) ?? nav[0];
  return <div className="ims-layout">
    <ImsHeader
      rol={esAdmin ? ADMINISTRACION : INSPECCION}
      inicio={base + '/' + nav[0][0]}
      enlaces={nav.map(([ruta, titulo, , grupo]) => [base + '/' + ruta, titulo, grupo])}
    />
    <PropertyHeader title={tp(titulo)} descripcion={tp(descripcion)} />
    <main className="ims-staff">
      <Routes>
        <Route index element={<Navigate to={nav[0][0]} replace />} />
        {esAdmin ? <>
          <Route path="resumen" element={<ResumenAdmin />} />
          <Route path="partners" element={<Partners />} />
          <Route path="solicitudes" element={<PartnerRequests />} />
          <Route path="propiedades" element={<Propiedades />} />
          <Route path="nombres" element={<Inspecciones />} />
          <Route path="anuncios" element={<Anuncios />} />
          <Route path="puntos" element={<Puntos />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="comisiones" element={<ComisionesDirectas admin />} />
          <Route path="recargas" element={<Recargas />} />
          <Route path="premium" element={<Premium />} />
          <Route path="reclamaciones" element={<Reclamaciones />} />
          <Route path="auditoria" element={<Auditoria />} />
          <Route path="universidades" element={<AdminUniversidades />} />
          <Route path="crecimiento" element={<CrecimientoAdmin />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="reservas" element={<Reservas />} />
          <Route path="legales" element={<TextosLegales />} />
          <Route path="testimonios" element={<Testimonios />} />
        </> : <>
          <Route path="pendientes" element={<Inspecciones />} />
          <Route path="historial" element={<Historial />} />
        </>}
        <Route path="*" element={<Navigate to={base} replace />} />
      </Routes>
    </main>
  </div>;
}
