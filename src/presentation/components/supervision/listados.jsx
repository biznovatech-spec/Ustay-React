import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import Registros, { Ficha } from './Registros';
import Estado from './Estado';
import { ROLES, acceso, campo, cifra, fecha, momento, nombrePropiedad } from './comun';

const useListado = (ruta, parametros) =>
  usePaginado(useCallback(p => api.get(ruta + consultaDe(p), acceso), [ruta]), { parametros });

export function Partners() {
  const [filtros, filtrar] = useState({});
  const consulta = useListado('/ims/admin/partners', filtros);
  return <section className="space-y-5">
    <form className="flex flex-wrap items-end gap-3" role="search" onSubmit={e => { e.preventDefault(); filtrar(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <label className="grid gap-1 text-sm font-semibold">Buscar<input className={campo} name="buscar" type="search" maxLength={120} placeholder="Nombre o correo" /></label>
      <Button type="submit">Buscar</Button>
    </form>
    <Registros consulta={consulta} titulo="Partners" clave="partner_id" vacio="No hay partners con ese nombre o correo." columnas={[
      ['Partner', p => <Ficha titulo={p.nombre}>{p.correo}</Ficha>],
      ['Propiedades', p => cifra(p.propiedades), 'ims-tabla-cifra'],
      ['Saldo de puntos', p => cifra(p.puntos), 'ims-tabla-cifra'],
    ]} />
  </section>;
}

export function Anuncios() {
  return <Registros consulta={useListado('/ims/admin/anuncios')} titulo="Anuncios" clave="promocion_id" vacio="Nadie ha destacado un cuarto todavía." columnas={[
    ['Cuarto', a => <Ficha titulo={a.cuarto}>{a.partner}</Ficha>],
    ['Plan', a => a.nombre_plan],
    ['Empieza', a => fecha(a.fecha_inicio)],
    ['Termina', a => fecha(a.fecha_fin)],
    ['Estado', a => <Estado valor={a.estado} />],
  ]} />;
}

export function Ajustes({ version }) {
  return <Registros consulta={useListado('/ims/admin/puntos', { version })} titulo="Ajustes anteriores" clave="ajuste_id" vacio="Todavía no hay ajustes." columnas={[
    ['Partner', a => <Ficha titulo={a.partner || 'Partner ' + a.partner_id}>{a.motivo}</Ficha>],
    ['Ajuste', a => <span className={a.puntos > 0 ? 'text-verde' : undefined}>{(a.puntos > 0 ? '+' : '−') + cifra(Math.abs(a.puntos))} puntos</span>, 'ims-tabla-cifra'],
    ['Quién lo hizo', a => a.administrador || 'Cuenta eliminada'],
    ['Fecha', a => a.fecha && momento(a.fecha)],
  ]} />;
}

const ACCIONES = {
  'comentario.resolver_reporte': 'Resolvió un reporte', 'descuento.guardar': 'Cambió el descuento',
  'documento.consultar': 'Consultó un documento', 'legal.crear': 'Registró un texto legal', 'legal.publicar': 'Publicó un texto legal',
  'partner.aprobar': 'Aprobó una solicitud de partner', 'partner.rechazar': 'Rechazó una solicitud de partner',
  'propiedad.asignar_inspector': 'Eligió quién revisa una propiedad', 'propiedad.verificacion': 'Revisó una propiedad',
  'puntos.ajustar': 'Ajustó puntos', 'recarga.acreditar': 'Acreditó una recarga', 'recarga.rechazar': 'Rechazó una recarga',
  'reclamacion.actuar': 'Atendió una reclamación', 'usuario.cambiar_rol': 'Cambió un rol',
  'usuario.reactivar': 'Reactivó una cuenta', 'usuario.suspender': 'Suspendió una cuenta',
};
const CAMPOS = { despues: 'después', version: 'versión', inspector_id: 'inspector', monto_soles: 'monto en soles' };
// a quien o a que afecto ya va en la primera columna
const INTERNOS = ['usuario_id', 'partner_id', 'ajuste_id', 'actuacion_id', 'comentario_id'];

function detalle({ accion, inspector, detalle: datos }) {
  const texto = dato => accion === 'usuario.cambiar_rol' && ROLES[dato] ? ROLES[dato].toLowerCase()
    : typeof dato === 'boolean' ? (dato ? 'sí' : 'no') : dato ?? 'cualquiera';
  return Object.entries(datos ?? {}).filter(([clave]) => !INTERNOS.includes(clave))
    .map(([clave, dato]) => (CAMPOS[clave] ?? clave.replaceAll('_', ' ')) + ': ' + (clave === 'inspector_id' && inspector || texto(dato))).join(' · ') || undefined;
}

export function Auditoria() {
  return <Registros consulta={useListado('/ims/admin/auditoria')} titulo="Auditoría" clave="auditoria_id" columnas={[
    ['Qué hizo', a => <Ficha titulo={ACCIONES[a.accion] ?? a.accion}>{a.afectado || a.recurso.replaceAll('_', ' ') + ' ' + a.recurso_id}</Ficha>],
    ['Quién', a => a.actor || 'Cuenta eliminada'],
    ['Cuándo', a => momento(a.fecha)],
    ['Detalle', detalle, 'ims-tabla-texto'],
  ]} />;
}

export function Historial() {
  return <Registros consulta={useListado('/ims/inspector/historial')} titulo="Mi historial" clave="informe_id" vacio="Todavía no has registrado ningún informe." columnas={[
    ['Propiedad', i => <Ficha titulo={nombrePropiedad(i)}>{i.zona}</Ficha>],
    ['Resultado', i => <Estado valor={i.resultado} />],
    ['Observaciones', i => i.observaciones, 'ims-tabla-texto'],
    ['Fecha', i => i.fecha && momento(i.fecha)],
  ]} />;
}
