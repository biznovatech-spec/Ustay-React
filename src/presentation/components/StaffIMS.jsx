import { useCallback, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { FiActivity, FiArrowUpRight, FiClipboard, FiHome, FiPercent, FiUsers } from 'react-icons/fi';
import { IconLogo } from '@/presentation/assets/icons/icon-logo';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Button } from '@/presentation/components/common/Button';
import Inspecciones from './profile/Inspecciones';
import PartnerRequests from './profile/PartnerRequests';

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
  historial: { informe_id: 'Informe', propiedad_id: 'ID de propiedad', nombre: 'Propiedad', resultado: 'Resultado', observaciones: 'Observaciones' },
};
const navAdmin = [
  ['resumen', 'Resumen'], ['partners', 'Partners'], ['solicitudes', 'Solicitudes de partner'],
  ['propiedades', 'Propiedades'], ['anuncios', 'Anuncios'], ['puntos', 'Puntos'], ['descuento', 'Descuento'], ['reportes', 'Reportes'],
];
const navInspector = [['pendientes', 'Propiedades pendientes'], ['historial', 'Mi historial']];
const acceso = { auth: true };
const numero = new Intl.NumberFormat('es-PE');

function EstadoCarga({ consulta }) {
  if (consulta.cargando) return <p role="status">Cargando…</p>;
  if (consulta.error) return <button className="underline" onClick={consulta.recargar}>No se pudo cargar. Reintentar</button>;
  return null;
}

function Resumen() {
  const consultar = useCallback(() => api.get(admin + '/resumen', acceso), []);
  const consulta = usePaginado(consultar);
  if (!consulta.datos || consulta.cargando || consulta.error) return <EstadoCarga consulta={consulta} />;
  return <section aria-label="Métricas de Viveaca" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {Object.entries(metrica).map(([clave, etiqueta]) => <div key={clave} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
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
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-secondary text-white"><tr>{campos.map(([clave, etiqueta]) =>
          <th key={clave} scope="col" className="px-4 py-3">{etiqueta}</th>)}</tr></thead>
        <tbody>{consulta.datos.items.map(item => <tr key={item[campos[0][0]]} className="border-t border-gray-100">
          {campos.map(([clave]) => <td key={clave} className="px-4 py-3">{item[clave] ?? '—'}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
  </>;
}

function AjustesPuntos() {
  const [version, refrescar] = useState(0);
  const [estado, setEstado] = useState({});
  async function guardar(e) {
    e.preventDefault();
    if (estado.guardando) return;
    const formulario = e.currentTarget;
    const d = new FormData(formulario);
    setEstado({ guardando: true });
    try {
      await api.post(admin + '/puntos', {
        partner_id: Number(d.get('partner_id')), puntos: Number(d.get('puntos')), motivo: d.get('motivo'),
      }, acceso);
      formulario.reset();
      refrescar(v => v + 1);
      setEstado({ aviso: 'Ajuste registrado.' });
    } catch (error) {
      setEstado({ error: error.message });
    }
  }
  return <div className="space-y-6">
    <form onSubmit={guardar} className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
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
  return <form onSubmit={guardar} className="max-w-xl space-y-4 rounded-xl border border-gray-200 bg-white p-5">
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

export default function StaffIMS({ esAdmin }) {
  const base = esAdmin ? '/IMS/admin' : '/IMS/inspector';
  const nav = esAdmin ? navAdmin : navInspector;
  return <div className="min-h-screen bg-gray-50 text-secondary">
    <header className="bg-secondary text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <Link to={base} className="flex items-center gap-3 font-semibold"><IconLogo className="size-10" /> IMS · {esAdmin ? 'Administración' : 'Inspección'}</Link>
        <Link to="/home" className="inline-flex items-center gap-2 rounded-md border border-white/60 px-3 py-2 text-sm">Ir a vista de usuario <FiArrowUpRight /></Link>
      </div>
    </header>
    <nav className="border-b border-gray-200 bg-white" aria-label="Navegación IMS">
      <div className="mx-auto flex max-w-7xl gap-4 overflow-x-auto px-5 sm:px-8">
        {nav.map(([ruta, titulo]) => <NavLink to={base + '/' + ruta} key={ruta}
          className={({ isActive }) => 'shrink-0 border-b-4 px-2 py-4 text-sm font-semibold ' + (isActive ? 'border-primary' : 'border-transparent')}>{titulo}</NavLink>)}
      </div>
    </nav>
    <div className="border-b border-gray-200 bg-secondary text-white"><div className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
      <h1 className="flex items-center gap-3 text-2xl font-bold">{esAdmin ? <FiHome /> : <FiClipboard />}{esAdmin ? 'Administración de Viveaca' : 'Panel de inspección'}</h1>
    </div></div>
    <main className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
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
        </> : <>
          <Route path="pendientes" element={<Inspecciones />} />
          <Route path="historial" element={<Tabla base={inspector} recurso="historial" />} />
        </>}
        <Route path="*" element={<Navigate to={base} replace />} />
      </Routes>
    </main>
  </div>;
}
