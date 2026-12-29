import { useState } from 'react';
import { api } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { acceso, campo } from './comun';
import { cuantos, tp } from '@/i18n/panel';

function efecto({ propiedades, rol_id }) {
  if (rol_id === 2 && propiedades > 0) {
    return cuantos(propiedades, 'Su propiedad y sus cuartos dejarán de verse en la web.', 'Sus {{n}} propiedades y sus cuartos dejarán de verse en la web.') + ' ';
  }
  return rol_id === 4 ? tp('Lo que tenía por revisar lo podrá tomar otro inspector.') + ' ' : '';
}

// suspender no borra nada: al reactivar, la cuenta y sus cuartos vuelven como estaban
export default function SuspenderCuenta({ cuenta, cerrar, alGuardar }) {
  const [estado, setEstado] = useState({});
  const activa = !cuenta.suspendida_desde;
  const titulo = tp(activa ? 'Suspender a {{nombre}}' : 'Reactivar a {{nombre}}', { nombre: cuenta.nombre });
  const ruta = '/ims/admin/usuarios/' + cuenta.usuario_id + '/suspension';
  async function guardar(e) {
    e.preventDefault();
    if (estado.ocupado) return;
    const motivo = new FormData(e.currentTarget).get('motivo')?.trim();
    if (activa && !motivo) return setEstado({ error: tp('Escribe el motivo.') });
    setEstado({ ocupado: true });
    try {
      await (activa ? api.put(ruta, { motivo }, acceso) : api.delete(ruta, acceso));
      alGuardar(tp(activa ? '{{nombre}} ya no puede entrar.' : '{{nombre}} ya puede volver a entrar.', { nombre: cuenta.nombre }));
    } catch (error) { setEstado({ error: error.message }); }
  }
  return <form onSubmit={guardar} className="ims-superficie grid justify-items-start gap-4 p-6" aria-label={titulo}>
    <div>
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="text-sm text-slate-600">{cuenta.correo}</p>
    </div>
    {activa ? <>
      <p>{tp('Se cerrará su sesión y no podrá volver a entrar.')} {efecto(cuenta)}{tp('No se borra nada, y las reservas en curso no se cancelan solas.')}</p>
      <label className="grid w-full max-w-xl gap-1 text-sm font-semibold">{tp('Motivo')}
        <input className={campo} name="motivo" maxLength={250} required />
        <span className="font-normal text-slate-600">{tp('Solo lo ve administración.')}</span></label>
    </> : <p>{tp('Suspendida por: {{motivo}}. Al reactivarla, todo vuelve como estaba.', { motivo: cuenta.suspension_motivo })}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    <div className="flex flex-wrap gap-2">
      <Button type="submit" disabled={estado.ocupado}>{activa ? tp('Suspender cuenta') : tp('Reactivar cuenta')}</Button>
      <Button type="button" variant="outline" onClick={cerrar}>{tp('Cancelar')}</Button>
    </div>
  </form>;
}
