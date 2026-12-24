import { useCallback, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ImsHeader from '@/presentation/partner/components/Header';
import PropertyHeader from '@/presentation/partner/components/PropertyHeader';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { Button } from '@/presentation/components/common/Button';
import Inspecciones from './profile/Inspecciones';
import PartnerRequests from './profile/PartnerRequests';
import ResumenAdmin from './ResumenAdmin';
import AdminUniversidades from './geo/AdminUniversidades';
import CrecimientoAdmin from './crecimiento/CrecimientoAdmin';
import EstadoCarga from './supervision/EstadoCarga';
import Usuarios from './supervision/Usuarios';
import Reservas from './supervision/Reservas';
import TextosLegales from './supervision/TextosLegales';
import Testimonios from './supervision/Testimonios';
import { acceso, campo, momento } from './supervision/comun';

const admin = '/ims/admin';
const inspector = '/ims/inspector';
const columnas = {
  partners: { partner_id: 'ID', nombre: 'Partner', propiedades: 'Propiedades', puntos: 'Saldo de puntos' },
  propiedades: { propiedad_id: 'ID', nombre: 'Propiedad', zona: 'Zona', n_pisos: 'Pisos', cuartos: 'Cuartos', estado_verificacion: 'Verificación' },
  anuncios: { promocion_id: 'ID', cuarto: 'Cuarto', nombre_plan: 'Plan', fecha_inicio: 'Inicio', fecha_fin: 'Fin', estado: 'Estado' },
  puntos: { ajuste_id: 'ID', partner_id: 'Partner', administrador_id: 'Administrador', puntos: 'Ajuste', motivo: 'Motivo' },
  auditoria: { auditoria_id: 'ID', fecha: 'Fecha', actor: 'Quién', accion: 'Acción', recurso: 'Recurso', recurso_id: 'ID del recurso', detalle: 'Detalle' },
  historial: { informe_id: 'Informe', propiedad_id: 'ID de propiedad', nombre: 'Propiedad', resultado: 'Resultado', observaciones: 'Observaciones' },
};
// ruta, titulo, para que sirve y grupo del menu
const navAdmin = [
  ['resumen', 'Resumen', 'Lo que falta atender y cómo está Viveaca hoy.'],
  ['crecimiento', 'Crecimiento', 'Qué buscan los estudiantes y dónde falta oferta.'],
  ['reservas', 'Reservas', 'En qué va cada reserva y su acuerdo. Las responde el partner desde el chat.'],
  ['usuarios', 'Usuarios', 'Todas las cuentas, con su rol.', 'Personas'],
  ['partners', 'Partners', 'Propietarios registrados, con sus propiedades y su saldo de puntos.', 'Personas'],
  ['solicitudes', 'Solicitudes de partner', 'Revisa los datos y documentos antes de aprobar.', 'Personas'],
  ['propiedades', 'Propiedades', 'Todas las propiedades registradas y su verificación.', 'Catálogo'],
  ['anuncios', 'Anuncios', 'Cuartos destacados, con su plan y sus fechas.', 'Catálogo'],
  ['universidades', 'Universidades', 'Sedes, accesos y tiempos de traslado.', 'Catálogo'],
  ['testimonios', 'Testimonios', 'Los que salen en la portada. Ocultar uno no lo borra.', 'Catálogo'],
  ['puntos', 'Puntos', 'Ajusta el saldo de un partner y revisa los ajustes anteriores.', 'Pagos'],
  ['recargas', 'Recargas', 'Acredita una recarga solo cuando compruebes que el pago llegó. Los puntos se suman en ese momento.', 'Pagos'],
  ['descuento', 'Descuento', 'El porcentaje de la campaña del primer mes.', 'Pagos'],
  ['reportes', 'Reportes', 'Comentarios que otras personas reportaron.', 'Revisión'],
  ['reclamaciones', 'Reclamaciones', 'El libro de reclamaciones y lo que se hizo en cada caso.', 'Revisión'],
  ['legales', 'Textos legales', 'Qué versión está vigente y cuántas personas la aceptaron.', 'Revisión'],
  ['auditoria', 'Auditoría', 'Quién hizo cada cambio y cuándo.', 'Revisión'],
];
const navInspector = [
  ['pendientes', 'Propiedades pendientes', 'Revisa cada propiedad y registra tu decisión.'],
  ['historial', 'Mi historial', 'Los informes que has registrado.'],
];
// las cifras se alinean a la derecha y los textos largos bajan de linea
const cifras = ['propiedades', 'puntos', 'cuartos', 'n_pisos'];
const largos = ['motivo', 'detalle', 'observaciones'];
const tonos = {
  Verificado: 'si', Activa: 'si', Aprobado: 'si', Pendiente: 'espera', Rechazado: 'no', 'No verificado': 'no',
};
const claseDe = clave => cifras.includes(clave) ? 'ims-tabla-cifra' : largos.includes(clave) ? 'ims-tabla-texto'
  : clave.endsWith('_id') ? 'ims-tabla-id' : undefined;
const conEstado = valor => valor && <span className={'ims-estado ims-estado-' + (tonos[valor] ?? 'neutro')}>{valor}</span>;
const numero = new Intl.NumberFormat('es-PE');
const cifra = valor => valor == null ? undefined : numero.format(valor);
const formatos = {
  propiedades: cifra, puntos: cifra, cuartos: cifra, n_pisos: cifra,
  estado: conEstado, estado_verificacion: conEstado, resultado: conEstado,
  fecha: momento,
  detalle: valor => Object.entries(valor ?? {}).map(([clave, dato]) => clave + ': ' + dato).join(' · ') || '—',
};

function Tabla({ recurso, version = 0, base = admin }) {
  const consultar = useCallback(parametros => api.get(base + '/' + recurso + consultaDe(parametros), acceso), [base, recurso]);
  const consulta = usePaginado(consultar, { parametros: { version } });
  if (consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  if (!consulta.datos?.items.length) return <p role="status">No hay registros.</p>;
  const campos = Object.entries(columnas[recurso]);
  return <>
    <div className="ims-tabla ims-tabla-media">
      <div className="overflow-x-auto" role="region" aria-label="Registros" tabIndex={0}>
        <table>
          <thead><tr>{campos.map(([clave, etiqueta]) =>
            <th key={clave} scope="col" className={claseDe(clave)}>{etiqueta}</th>)}</tr></thead>
          <tbody>{consulta.datos.items.map(item => <tr key={item[campos[0][0]]}>
            {campos.map(([clave]) => <td key={clave} className={claseDe(clave)}>{formatos[clave]?.(item[clave]) ?? item[clave] ?? '—'}</td>)}
          </tr>)}</tbody>
        </table>
      </div>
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
      <h2 className="text-lg font-semibold">Ajustar saldo de un partner</h2>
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
    <h2 className="text-lg font-semibold">Descuento del primer mes</h2>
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
  const seccion = useLocation().pathname.split('/')[3];
  const [, titulo, descripcion] = nav.find(([ruta]) => ruta === seccion) ?? nav[0];
  return <div className="ims-layout">
    <ImsHeader
      rol={esAdmin ? 'Administración' : 'Inspección'}
      inicio={base + '/' + nav[0][0]}
      enlaces={nav.map(([ruta, titulo, , grupo]) => [base + '/' + ruta, titulo, grupo])}
    />
    <PropertyHeader title={titulo} descripcion={descripcion} />
    <main className="ims-staff">
      <Routes>
        <Route index element={<Navigate to={nav[0][0]} replace />} />
        {esAdmin ? <>
          <Route path="resumen" element={<ResumenAdmin />} />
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
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="reservas" element={<Reservas />} />
          <Route path="legales" element={<TextosLegales />} />
          <Route path="testimonios" element={<Testimonios />} />
        </> : <>
          <Route path="pendientes" element={<Inspecciones />} />
          <Route path="historial" element={<Tabla base={inspector} recurso="historial" />} />
        </>}
        <Route path="*" element={<Navigate to={base} replace />} />
      </Routes>
    </main>
  </div>;
}
