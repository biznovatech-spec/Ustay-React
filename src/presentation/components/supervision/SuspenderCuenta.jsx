import { useState } from 'react';
import { api } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { acceso, campo } from './comun';

function efecto({ propiedades, rol_id }) {
  if (rol_id === 2 && propiedades > 0) {
    return (propiedades === 1 ? 'Su propiedad y sus cuartos dejarán' : 'Sus ' + propiedades + ' propiedades y sus cuartos dejarán') + ' de verse en la web. ';
  }
  return rol_id === 4 ? 'Lo que tenía por revisar lo podrá tomar otro inspector. ' : '';
}

// suspender no borra nada: al reactivar, la cuenta y sus cuartos vuelven como estaban
export default function SuspenderCuenta({ cuenta, cerrar, alGuardar }) {
  const [estado, setEstado] = useState({});
  const activa = !cuenta.suspendida_desde;
  const titulo = (activa ? 'Suspender a ' : 'Reactivar a ') + cuenta.nombre;
  const ruta = '/ims/admin/usuarios/' + cuenta.usuario_id + '/suspension';
  async function guardar(e) {
    e.preventDefault();
    if (estado.ocupado) return;
    const motivo = new FormData(e.currentTarget).get('motivo')?.trim();
    if (activa && !motivo) return setEstado({ error: 'Escribe el motivo.' });
    setEstado({ ocupado: true });
    try {
      await (activa ? api.put(ruta, { motivo }, acceso) : api.delete(ruta, acceso));
      alGuardar(cuenta.nombre + (activa ? ' ya no puede entrar.' : ' ya puede volver a entrar.'));
    } catch (error) { setEstado({ error: error.message }); }
  }
  return <form onSubmit={guardar} className="ims-superficie grid justify-items-start gap-4 p-6" aria-label={titulo}>
    <div>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="text-sm text-slate-600">{cuenta.correo}</p>
    </div>
    {activa ? <>
      <p>Se cerrará su sesión y no podrá volver a entrar. {efecto(cuenta)}No se borra nada, y las reservas en curso no se cancelan solas.</p>
      <label className="grid w-full max-w-xl gap-1 text-sm font-semibold">Motivo
        <input className={campo} name="motivo" maxLength={250} required />
        <span className="font-normal text-slate-600">Solo lo ve administración.</span></label>
    </> : <p>Suspendida por: {cuenta.suspension_motivo}. Al reactivarla, todo vuelve como estaba.</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={estado.ocupado}>{activa ? 'Suspender cuenta' : 'Reactivar cuenta'}</Button>
      <Button type="button" variant="outline" onClick={cerrar}>Cancelar</Button>
    </div>
  </form>;
}
