import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import Registros, { Ficha } from './Registros';
import SuspenderCuenta from './SuspenderCuenta';
import { ROLES, acceso, campo, cifra, dia } from './comun';
import { cuantos, tp } from '@/i18n/panel';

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
      alGuardar(tp('{{nombre}} ahora es {{rol}}.', { nombre: cuenta.nombre, rol: tp(ROLES[rol]).toLowerCase() }));
    } catch (error) { setEstado({ error: error.message }); }
  }
  return <form onSubmit={guardar} className="ims-superficie grid justify-items-start gap-4 p-6" aria-label={tp('Cambiar el rol de {{nombre}}', { nombre: cuenta.nombre })}>
    <div>
      <h2 className="text-lg font-semibold">{tp('Cambiar el rol de {{nombre}}', { nombre: cuenta.nombre })}</h2>
      <p className="text-sm text-slate-600">{tp('{{correo}} · hoy es {{rol}}', { correo: cuenta.correo, rol: tp(ROLES[cuenta.rol_id]).toLowerCase() })}</p>
    </div>
    <label className="grid gap-1 text-sm font-semibold">{tp('Nuevo rol')}<select className={campo} value={rol} onChange={e => { elegir(e.target.value); setEstado({}); }}>
      {roles.map(([id, nombre]) => <option key={id} value={id}>{tp(nombre)}</option>)}
    </select></label>
    {cambia && <p>{tp(PERMISOS[rol])}{cuenta.rol_id === 2 && cuenta.propiedades > 0 && <> {cuantos(cuenta.propiedades,
      'Su propiedad seguirá registrada a su nombre, pero ya no podrá gestionarla.',
      'Sus {{n}} propiedades seguirán registradas a su nombre, pero ya no podrá gestionarlas.')}</>}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={!cambia || estado.ocupado}>{tp('Cambiar rol')}</Button>
      <Button type="button" variant="outline" onClick={cerrar}>{tp('Cancelar')}</Button>
    </div>
  </form>;
}

export default function Usuarios() {
  const [filtros, filtrar] = useState({});
  const [abierta, elegir] = useState(null);
  const [aviso, avisar] = useState('');
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/usuarios' + consultaDe(p), acceso), []), { parametros: filtros });
  const Panel = abierta?.accion === 'rol' ? CambioRol : SuspenderCuenta;
  function abrir(accion, cuenta) { avisar(''); elegir({ accion, cuenta }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  return <section className="space-y-5">
    <form className="flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); filtrar(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <label className="grid gap-1 text-sm font-semibold">{tp('Buscar')}<input className={campo} name="buscar" type="search" maxLength={120} placeholder={tp('Nombre o correo')} /></label>
      <label className="grid gap-1 text-sm font-semibold">{tp('Rol')}<select className={campo} name="rol_id">
        <option value="">{tp('Todos')}</option>{roles.map(([id, nombre]) => <option key={id} value={id}>{tp(nombre)}</option>)}
      </select></label>
      <label className="grid gap-1 text-sm font-semibold">{tp('Estado')}<select className={campo} name="estado">
        <option value="">{tp('Todas')}</option><option value="suspendidas">{tp('Suspendidas')}</option>
      </select></label>
      <Button type="submit">{tp('Filtrar')}</Button>
    </form>
    {aviso && <p role="status">{aviso}</p>}
    {abierta && <Panel key={abierta.accion + abierta.cuenta.usuario_id} cuenta={abierta.cuenta} cerrar={() => elegir(null)}
      alGuardar={mensaje => { elegir(null); avisar(mensaje); consulta.recargar(); }} />}
    <Registros consulta={consulta} titulo={tp('Cuentas')} clave="usuario_id" vacio={tp('No hay cuentas con esos filtros.')} columnas={[
      [tp('Cuenta'), u => <Ficha titulo={u.nombre}>{u.correo}{!u.correo_verificado && ' · ' + tp('sin verificar')}</Ficha>],
      [tp('Rol'), u => <span className="ims-avance">{tp(ROLES[u.rol_id])}{u.suspendida_desde
        && <span className="ims-estado ims-estado-no" title={u.suspension_motivo}>{tp('Suspendida')}</span>}</span>],
      [tp('Registro'), u => dia(u.fecha_registro)],
      [tp('Propiedades'), u => cifra(u.propiedades), 'ims-tabla-cifra'],
      [tp('Reservas pedidas'), u => cifra(u.reservas), 'ims-tabla-cifra'],
      [tp('Acciones'), u => <span className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" aria-label={tp('Cambiar el rol de {{nombre}}', { nombre: u.nombre })} onClick={() => abrir('rol', u)}>{tp('Cambiar rol')}</Button>
        {(u.rol_id !== 3 || u.suspendida_desde) && <Button size="sm" variant="outline"
          aria-label={tp(u.suspendida_desde ? 'Reactivar a {{nombre}}' : 'Suspender a {{nombre}}', { nombre: u.nombre })}
          onClick={() => abrir('suspension', u)}>{u.suspendida_desde ? tp('Reactivar') : tp('Suspender')}</Button>}
      </span>],
    ]} />
  </section>;
}
