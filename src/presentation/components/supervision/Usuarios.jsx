import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { Paginator } from '@/presentation/components/common/Paginator';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import EstadoCarga from './EstadoCarga';
import SuspenderCuenta from './SuspenderCuenta';
import { ROLES, acceso, campo, dia } from './comun';

const roles = Object.entries(ROLES);
const PERMISOS = {
  1: 'Podrá buscar cuartos, escribir y reservar.',
  2: 'Podrá registrar propiedades y publicar cuartos.',
  3: 'Verá y gestionará todo el panel, incluidos los pagos y los datos de las personas.',
  4: 'Podrá aprobar o rechazar propiedades.',
};

// el cambio vale desde ya y queda en Auditoria, por eso se confirma aparte
function CambioRol({ cuenta, cerrar, alGuardar }) {
  const [rol, elegir] = useState(String(cuenta.rol_id));
  const [estado, setEstado] = useState({});
  const cambia = Number(rol) !== cuenta.rol_id;
  async function guardar(e) {
    e.preventDefault();
    if (!cambia || estado.ocupado) return;
    setEstado({ ocupado: true });
    try {
      await api.put('/usuario/update-role/' + cuenta.usuario_id, { rol_id: Number(rol) }, acceso);
      alGuardar(cuenta.nombre + ' ahora es ' + ROLES[rol].toLowerCase() + '.');
    } catch (error) { setEstado({ error: error.message }); }
  }
  return <form onSubmit={guardar} className="ims-superficie grid justify-items-start gap-4 p-6" aria-label={'Cambiar el rol de ' + cuenta.nombre}>
    <div>
      <h2 className="text-lg font-semibold">Cambiar el rol de {cuenta.nombre}</h2>
      <p className="text-sm text-slate-600">{cuenta.correo} · hoy es {ROLES[cuenta.rol_id].toLowerCase()}</p>
    </div>
    <label className="grid gap-1 text-sm font-semibold">Nuevo rol<select className={campo} value={rol} onChange={e => { elegir(e.target.value); setEstado({}); }}>
      {roles.map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
    </select></label>
    {cambia && <p>{PERMISOS[rol]}{cuenta.rol_id === 2 && cuenta.propiedades > 0
      && ' Sus ' + cuenta.propiedades + ' propiedades seguirán registradas a su nombre, pero ya no podrá gestionarlas.'}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={!cambia || estado.ocupado}>Cambiar rol</Button>
      <Button type="button" variant="outline" onClick={cerrar}>Cancelar</Button>
    </div>
  </form>;
}

export default function Usuarios() {
  const [filtros, filtrar] = useState({});
  const [abierta, elegir] = useState(null);
  const [aviso, avisar] = useState('');
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/usuarios' + consultaDe(p), acceso), []), { parametros: filtros });
  const items = consulta.datos?.items ?? [];
  const Panel = abierta?.accion === 'rol' ? CambioRol : SuspenderCuenta;
  function abrir(accion, cuenta) { avisar(''); elegir({ accion, cuenta }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  return <section className="space-y-5">
    <form className="flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); filtrar(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <label className="grid gap-1 text-sm font-semibold">Buscar<input className={campo} name="buscar" type="search" maxLength={120} placeholder="Nombre o correo" /></label>
      <label className="grid gap-1 text-sm font-semibold">Rol<select className={campo} name="rol_id">
        <option value="">Todos</option>{roles.map(([id, nombre]) => <option key={id} value={id}>{nombre}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm font-semibold">Estado<select className={campo} name="estado">
        <option value="">Todas</option><option value="suspendidas">Suspendidas</option>
      </select></label>
      <Button type="submit">Filtrar</Button>
    </form>
    {aviso && <p role="status">{aviso}</p>}
    {abierta && <Panel key={abierta.accion + abierta.cuenta.usuario_id} cuenta={abierta.cuenta} cerrar={() => elegir(null)}
      alGuardar={mensaje => { elegir(null); avisar(mensaje); consulta.recargar(); }} />}
    <EstadoCarga consulta={consulta} />
    {!consulta.cargando && !consulta.error && (items.length ? <>
      <div className="ims-tabla ims-tabla-media"><div className="overflow-x-auto" role="region" aria-label="Cuentas" tabIndex={0}>
        <table>
          <thead><tr>
            <th scope="col">ID</th><th scope="col">Cuenta</th><th scope="col">Rol</th><th scope="col">Registro</th>
            <th scope="col" className="ims-tabla-cifra">Propiedades</th><th scope="col" className="ims-tabla-cifra">Reservas pedidas</th>
            <th scope="col"><span className="sr-only">Acciones</span></th>
          </tr></thead>
          <tbody>{items.map(item => <tr key={item.usuario_id}>
            <td className="ims-tabla-id">{item.usuario_id}</td>
            <td><span className="font-medium">{item.nombre}</span>
              <small className="block text-[#66666d]">{item.correo}{!item.correo_verificado && ' · sin verificar'}</small></td>
            <td>{ROLES[item.rol_id] ?? '—'}{item.suspendida_desde
              && <span className="ims-estado ims-estado-no ml-2" title={item.suspension_motivo}>Suspendida</span>}</td>
            <td>{dia(item.fecha_registro)}</td>
            <td className="ims-tabla-cifra">{item.propiedades}</td>
            <td className="ims-tabla-cifra">{item.reservas}</td>
            <td><div className="flex gap-2">
              <Button size="sm" variant="outline" aria-label={'Cambiar el rol de ' + item.nombre} onClick={() => abrir('rol', item)}>Cambiar rol</Button>
              {(item.rol_id !== 3 || item.suspendida_desde) && <Button size="sm" variant="outline"
                aria-label={(item.suspendida_desde ? 'Reactivar a ' : 'Suspender a ') + item.nombre}
                onClick={() => abrir('suspension', item)}>{item.suspendida_desde ? 'Reactivar' : 'Suspender'}</Button>}
            </div></td>
          </tr>)}</tbody>
        </table>
      </div></div>
      <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
    </> : <p role="status">No hay cuentas con esos filtros.</p>)}
  </section>;
}
