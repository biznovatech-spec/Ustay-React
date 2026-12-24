import { useCallback, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { FiActivity, FiClipboard, FiHome, FiPercent, FiUsers } from 'react-icons/fi';
import ImsHeader from '@/presentation/partner/components/Header';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { Button } from '@/presentation/components/common/Button';
import Inspecciones from './profile/Inspecciones';
import PartnerRequests from './profile/PartnerRequests';
import AdminUniversidades from './geo/AdminUniversidades';
import CrecimientoAdmin from './crecimiento/CrecimientoAdmin';

const admin = '/ims/admin';
const inspector = '/ims/inspector';
const campo = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm';
const metrica = {
  cuentas: 'Cuentas totales', usuarios: 'Usuarios', partners: 'Partners', inspectores: 'Inspectores',
  administradores: 'Administradores', propiedades: 'Propiedades', propiedades_verificadas: 'Propiedades verificadas',
  cuartos: 'Cuartos', cuartos_disponibles: 'Cuartos disponibles', solicitudes_pendientes: 'Solicitudes pendientes',
  anuncios: 'Anuncios', anuncios_activos: 'Anuncios activos',
};
const columnas = {
  partners: { partner_id: 'ID', nombre: 'Partner', propiedades: 'Propiedades', puntos: 'Saldo de puntos' },
  propiedades: { propiedad_id: 'ID', nombre: 'Propiedad', zona: 'Zona', n_pisos: 'Pisos', cuartos: 'Cuartos', estado_verificacion: 'Verificación' },
  anuncios: { promocion_id: 'ID', cuarto: 'Cuarto', nombre_plan: 'Plan', fecha_inicio: 'Inicio', fecha_fin: 'Fin', estado: 'Estado' },
  puntos: { ajuste_id: 'ID', partner_id: 'Partner', administrador_id: 'Administrador', puntos: 'Ajuste', motivo: 'Motivo' },
  auditoria: { auditoria_id: 'ID', fecha: 'Fecha', actor: 'Quién', accion: 'Acción', recurso: 'Recurso', recurso_id: 'ID del recurso', detalle: 'Detalle' },
  historial: { informe_id: 'Informe', propiedad_id: 'ID de propiedad', nombre: 'Propiedad', resultado: 'Resultado', observaciones: 'Observaciones' },
};
const navAdmin = [
  ['resumen', 'Resumen'], ['crecimiento', 'Crecimiento'], ['partners', 'Partners'], ['solicitudes', 'Solicitudes de partner'],
  ['propiedades', 'Propiedades'], ['anuncios', 'Anuncios'], ['puntos', 'Puntos'], ['descuento', 'Descuento'], ['reportes', 'Reportes'],
  ['recargas', 'Recargas'], ['reclamaciones', 'Reclamaciones'], ['auditoria', 'Auditoría'],
  ['universidades', 'Universidades'],
];
const navInspector = [['pendientes', 'Propiedades pendientes'], ['historial', 'Mi historial']];
const acceso = { auth: true };
const numero = new Intl.NumberFormat('es-PE');
const momento = valor => new Date(valor).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Lima' });
const formatos = {
  fecha: momento,
  detalle: valor => Object.entries(valor ?? {}).map(([clave, dato]) => clave + ': ' + dato).join(' · ') || '—',
};

function EstadoCarga({ consulta }) {
  if (consulta.cargando) return <p role="status">Cargando…</p>;
  if (consulta.error) return <button className="underline" onClick={consulta.recargar}>No se pudo cargar. Reintentar</button>;
  return null;
}

function Resumen() {
  const consultar = useCallback(() => api.get(admin + '/resumen', acceso), []);
  const consulta = usePaginado(consultar);
  if (!consulta.datos || consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  return <section aria-label="Métricas de Viveaca" className="ims-metricas grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {Object.entries(metrica).map(([clave, etiqueta]) => <div key={clave} className="ims-superficie p-5 shadow-sm">
      <FiActivity className="mb-3 text-primary" aria-hidden="true" />
      <p className="text-sm text-slate-600">{etiqueta}</p>
      <strong className="text-3xl">{numero.format(consulta.datos[clave])}</strong>
    </div>)}
  </section>;
}

function Tabla({ recurso, version = 0, base = admin }) {
  const consultar = useCallback(parametros => api.get(base + '/' + recurso + consultaDe(parametros), acceso), [base, recurso]);
  const consulta = usePaginado(consultar, { parametros: { version } });
  if (consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  if (!consulta.datos?.items.length) return <p role="status">No hay registros.</p>;
  const campos = Object.entries(columnas[recurso]);
  return <>
    <div className="overflow-x-auto ims-superficie shadow-sm">
      <table className="w-full text-left text-sm">
        <thead><tr>{campos.map(([clave, etiqueta]) =>
          <th key={clave} scope="col" className="px-4 py-3">{etiqueta}</th>)}</tr></thead>
        <tbody>{consulta.datos.items.map(item => <tr key={item[campos[0][0]]} className="border-t border-gray-100">
          {campos.map(([clave]) => <td key={clave} className="px-4 py-3">{formatos[clave]?.(item[clave]) ?? item[clave] ?? '—'}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
  </>;
}

function AjustesPuntos() {
  const conClave = useClaveOperacion();
  const [version, refrescar] = useState(0);
  const [estado, setEstado] = useState({});
  async function guardar(e) {
    e.preventDefault();
    if (estado.guardando) return;
    const formulario = e.currentTarget;
    const d = new FormData(formulario);
    setEstado({ guardando: true });
    try {
      await api.post(admin + '/puntos', conClave({
        partner_id: Number(d.get('partner_id')), puntos: Number(d.get('puntos')), motivo: d.get('motivo'),
      }, version), acceso);
      formulario.reset();
      refrescar(v => v + 1);
      setEstado({ aviso: 'Ajuste registrado.' });
    } catch (error) {
      setEstado({ error: error.message });
    }
  }
  return <div className="space-y-6">
    <form onSubmit={guardar} className="space-y-4 ims-superficie p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold"><FiUsers /> Ajustar saldo de un partner</h2>
      <p className="text-sm text-slate-600">Usa el ID de la lista de Partners. Ingresa puntos positivos para abonar o negativos para descontar.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-semibold">ID del partner<input className={campo} name="partner_id" type="number" min="1" required /></label>
        <label className="grid gap-1 text-sm font-semibold">Puntos<input className={campo} name="puntos" type="number" min="-100000" max="100000" required /></label>
        <label className="grid gap-1 text-sm font-semibold">Motivo<input className={campo} name="motivo" maxLength={250} required /></label>
      </div>
      <Button type="submit" disabled={estado.guardando}>Registrar ajuste</Button>
      {estado.aviso && <p role="status">{estado.aviso}</p>}
      {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    </form>
    <Tabla recurso="puntos" version={version} />
  </div>;
}

function Descuento() {
  const consultar = useCallback(() => api.get(admin + '/descuento', acceso), []);
  const consulta = usePaginado(consultar);
  const [valor, setValor] = useState(null);
  const [estado, setEstado] = useState({});
  if (!consulta.datos || consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  const porcentaje = valor ?? consulta.datos.porcentaje;
  async function guardar(e) {
    e.preventDefault();
    if (estado.guardando) return;
    setEstado({ guardando: true });
    try {
      await api.put(admin + '/descuento', { porcentaje: Number(porcentaje) }, acceso);
      setEstado({ aviso: 'Porcentaje guardado.' });
    } catch (error) {
      setEstado({ error: error.message });
    }
  }
  return <form onSubmit={guardar} className="max-w-xl space-y-4 ims-superficie p-5">
    <h2 className="flex items-center gap-2 text-lg font-bold"><FiPercent /> Descuento del primer mes</h2>
    <p className="text-sm text-slate-600">Guarda el porcentaje de la campaña. La cifra queda configurada para administración y no modifica los precios ni realiza cobros.</p>
    <label className="grid gap-1 text-sm font-semibold">Porcentaje<input className={campo} value={porcentaje} onChange={e => { setValor(e.target.value); setEstado({}); }} type="number" min="0" max="100" required /></label>
    <Button type="submit" disabled={estado.guardando}>Guardar porcentaje</Button>
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
  </form>;
}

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
      setEstado({ aviso: retirar ? 'Comentario retirado.' : 'Comentario conservado.' });
    } catch (e) { setEstado({ error: e.message }); }
  }
  if (consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Reportes de comentarios</h2>
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert">{estado.error}</p>}
    {!consulta.datos?.items.length && <p>No hay reportes pendientes.</p>}
    {consulta.datos?.items.map(item => <article key={item.reporte_id} className="space-y-2 rounded-xl border bg-white p-5">
      <h3 className="font-bold">Propiedad #{item.propiedad_id}</h3>
      <p className="break-words"><strong>Comentario</strong> · {item.comentario}</p>
      <p className="break-words"><strong>Motivo</strong> · {item.motivo}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={estado.ocupado} onClick={() => resolver(item.reporte_id, false)}>Conservar</Button>
        <Button disabled={estado.ocupado} onClick={() => resolver(item.reporte_id, true)}>Retirar comentario</Button>
      </div>
    </article>)}
    <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
  </section>;
}

function Recargas() {
  const consultar = useCallback(pag => api.get(admin + '/recargas' + consultaDe(pag), acceso), []);
  const consulta = usePaginado(consultar);
  const [estado, setEstado] = useState({});
  async function resolver(e, id) {
    e.preventDefault();
    if (estado.ocupado) return;
    const decision = e.nativeEvent.submitter.value;
    const referencia = new FormData(e.currentTarget).get('referencia').trim();
    if (decision === 'Acreditada' && !referencia) return setEstado({ error: 'Escribe la referencia del pago para acreditar.' });
    setEstado({ ocupado: true });
    try {
      await api.put(admin + '/recargas/' + id, { estado: decision, referencia: referencia || undefined }, acceso);
      await consulta.recargar();
      setEstado({ aviso: decision === 'Acreditada' ? 'Recarga acreditada.' : 'Recarga rechazada.' });
    } catch (error) { setEstado({ error: error.message }); }
  }
  if (consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  return <section className="space-y-4">
    <h2 className="text-xl font-bold">Recargas de puntos</h2>
    <p className="text-sm text-slate-600">Acredita una recarga solo cuando compruebes que el pago llegó. Los puntos se suman en ese momento.</p>
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    {!consulta.datos?.items.length && <p>No hay recargas.</p>}
    {consulta.datos?.items.map(item => <article key={item.recarga_id} className="space-y-3 p-5">
      <h3 className="font-bold">{item.nombre} · S/ {item.monto_soles} · {item.puntos_obtenidos} puntos</h3>
      <p className="text-sm text-slate-600">
        Recarga {item.recarga_id} · Partner {item.partner_id} · {momento(item.fecha_recarga)} · {item.estado === 'Pendiente' ? 'Por confirmar' : item.estado}
        {item.origen === 'Prueba' && ' · De prueba'}{item.referencia_pago && ' · Referencia ' + item.referencia_pago}
      </p>
      {item.estado === 'Pendiente' && <form className="flex flex-wrap items-end gap-2" onSubmit={e => resolver(e, item.recarga_id)}>
        <label className="grid gap-1 text-sm font-semibold">Referencia del pago<input className={campo} name="referencia" maxLength={80} /></label>
        <Button type="submit" value="Acreditada" disabled={estado.ocupado}>Acreditar</Button>
        <Button type="submit" value="Rechazada" variant="outline" disabled={estado.ocupado}>Rechazar</Button>
      </form>}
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
      setEstado({ aviso: 'Actuación registrada.' });
    } catch (error) { setEstado({ error: error.message }); }
  }
  if (!consulta.datos || consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  const { reclamacion, actuaciones } = consulta.datos;
  return <section className="space-y-5">
    <button type="button" className="underline" onClick={volver}>Volver a la lista</button>
    <h2 className="break-all text-xl font-bold">{reclamacion.numero}</h2>
    <p className="text-sm text-slate-600">{momento(reclamacion.fecha)} · {reclamacion.estado}</p>
    <dl className="ims-superficie grid gap-4 p-5 sm:grid-cols-2">
      {Object.entries(datosReclamacion).filter(([clave]) => reclamacion.datos[clave]).map(([clave, etiqueta]) =>
        <div key={clave} className={['mensaje', 'pedido'].includes(clave) ? 'sm:col-span-2' : undefined}>
          <dt className="text-sm text-slate-600">{etiqueta}</dt>
          <dd className="whitespace-pre-wrap break-words">{String(reclamacion.datos[clave])}</dd>
        </div>)}
    </dl>
    <h3 className="text-lg font-bold">Historial de actuaciones</h3>
    {!actuaciones.length && <p>Todavía no hay actuaciones.</p>}
    <ol className="space-y-3">{actuaciones.map(a => <li key={a.actuacion_id} className="ims-superficie p-4">
      <p className="text-sm text-slate-600">{momento(a.fecha)} · {a.administrador || 'Cuenta eliminada'} · {a.estado_anterior === a.estado_nuevo ? a.estado_nuevo : a.estado_anterior + ' → ' + a.estado_nuevo}</p>
      <p className="mt-1 whitespace-pre-wrap break-words">{a.nota}</p>
    </li>)}</ol>
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {reclamacion.estado !== 'Cerrada' && <form onSubmit={actuar} className="ims-superficie grid gap-3 p-5">
      <label className="grid gap-1 text-sm font-semibold">Estado<select className={campo} name="estado" defaultValue={reclamacion.estado}>
        {estadosReclamacion.slice(estadosReclamacion.indexOf(reclamacion.estado)).map(e => <option key={e}>{e}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm font-semibold">Qué se hizo<textarea className={campo} name="nota" rows={3} maxLength={2000} required /></label>
      <p className="text-sm text-slate-600">Queda en el historial con tu nombre. La respuesta a la persona se envía aparte.</p>
      {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
      <Button type="submit" className="justify-self-start" disabled={estado.ocupado}>Registrar actuación</Button>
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
    <h2 className="text-xl font-bold">Libro de reclamaciones</h2>
    <form className="flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); filtrar(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <label className="grid gap-1 text-sm font-semibold">Buscar<input className={campo} name="buscar" type="search" maxLength={120} placeholder="Constancia, nombre o correo" defaultValue={filtros.buscar} /></label>
      <label className="grid gap-1 text-sm font-semibold">Estado<select className={campo} name="estado" defaultValue={filtros.estado}>
        <option value="">Todos</option>{estadosReclamacion.map(e => <option key={e}>{e}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm font-semibold">Tipo<select className={campo} name="categoria" defaultValue={filtros.categoria}>
        <option value="">Todos</option><option>Reclamo</option><option>Queja</option>
      </select></label>
      <Button type="submit">Filtrar</Button>
    </form>
    <EstadoCarga consulta={consulta} />
    {!consulta.cargando && !consulta.error && <>
      {!consulta.datos?.items.length && <p role="status">No hay reclamaciones con esos filtros.</p>}
      {consulta.datos?.items.map(item => <article key={item.solicitud} className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <h3 className="break-words font-bold">{item.asunto}</h3>
          <p className="break-words text-sm text-slate-600">{item.categoria} · {item.nombre} · {momento(item.fecha)} · {item.estado}</p>
        </div>
        <Button variant="outline" aria-label={'Abrir ' + item.numero} onClick={() => abrir(item.solicitud)}>Abrir</Button>
      </article>)}
      <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
    </>}
  </section>;
}

export default function StaffIMS({ esAdmin }) {
  const base = esAdmin ? '/IMS/admin' : '/IMS/inspector';
  const nav = esAdmin ? navAdmin : navInspector;
  return <div className="ims-layout">
    <ImsHeader
      rol={esAdmin ? 'Administración' : 'Inspección'}
      inicio={base + '/' + nav[0][0]}
      enlaces={nav.map(([ruta, titulo]) => [base + '/' + ruta, titulo])}
    />
    <div className="ims-titulo">
      <h1 className="flex items-center gap-3 text-2xl font-bold">{esAdmin ? <FiHome /> : <FiClipboard />}{esAdmin ? 'Administración de Viveaca' : 'Panel de inspección'}</h1>
    </div>
    <main className="ims-staff">
      <Routes>
        <Route index element={<Navigate to={nav[0][0]} replace />} />
        {esAdmin ? <>
          <Route path="resumen" element={<Resumen />} />
          <Route path="partners" element={<Tabla key="partners" recurso="partners" />} />
          <Route path="solicitudes" element={<PartnerRequests />} />
          <Route path="propiedades" element={<Tabla key="propiedades" recurso="propiedades" />} />
          <Route path="anuncios" element={<Tabla key="anuncios" recurso="anuncios" />} />
          <Route path="puntos" element={<AjustesPuntos />} />
          <Route path="descuento" element={<Descuento />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="recargas" element={<Recargas />} />
          <Route path="reclamaciones" element={<Reclamaciones />} />
          <Route path="auditoria" element={<Tabla key="auditoria" recurso="auditoria" />} />
          <Route path="universidades" element={<AdminUniversidades />} />
          <Route path="crecimiento" element={<CrecimientoAdmin />} />
        </> : <>
          <Route path="pendientes" element={<Inspecciones />} />
          <Route path="historial" element={<Tabla base={inspector} recurso="historial" />} />
        </>}
        <Route path="*" element={<Navigate to={base} replace />} />
      </Routes>
    </main>
  </div>;
}
