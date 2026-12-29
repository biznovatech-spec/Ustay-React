import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import Registros, { Ficha } from './Registros';
import { acceso, campo, momento } from './comun';
import { tp } from '@/i18n/panel';

const ESTADOS = { Pendiente: ['Por responder', 'espera'], Aceptada: ['Aceptada', 'si'], Rechazada: ['Rechazada', 'no'], Cancelada: ['Cancelada', 'neutro'] };
const ACUERDOS = { pendiente: 'Falta que el estudiante responda', cambios_solicitados: 'El estudiante pidió cambios', confirmada: 'Condiciones confirmadas' };
const acuerdo = r => tp(ACUERDOS[r.acuerdo] ?? (r.estado === 'Aceptada' ? 'Aún sin propuesta' : null));

// solo se consulta: aceptar, rechazar y acordar es cosa del partner y del estudiante
export default function Reservas() {
  const [estado, filtrar] = useState('');
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/reservas' + consultaDe(p), acceso), []), { parametros: { estado } });
  return <section className="space-y-5">
    <label className="grid w-fit gap-1 text-sm font-semibold">{tp('Estado')}<select className={campo} value={estado} onChange={e => filtrar(e.target.value)}>
      <option value="">{tp('Todos')}</option>{Object.entries(ESTADOS).map(([clave, [nombre]]) => <option key={clave} value={clave}>{tp(nombre)}</option>)}
    </select></label>
    <Registros consulta={consulta} titulo={tp('Reservas')} clave="reserva_id" vacio={estado ? tp('No hay reservas con ese estado.') : tp('No hay reservas.')} columnas={[
      [tp('Cuarto'), r => <Ficha titulo={r.cuarto || tp('Sin nombre')}>{r.propiedad}</Ficha>],
      [tp('Estudiante'), r => r.estudiante],
      [tp('Partner'), r => r.partner],
      [tp('Pedida'), r => momento(r.fecha_solicitud)],
      [tp('Estado'), r => <span className="ims-avance">
        <span className={'ims-estado ims-estado-' + (ESTADOS[r.estado]?.[1] ?? 'neutro')}>{tp(ESTADOS[r.estado]?.[0] ?? r.estado)}</span>
        {r.estado !== 'Pendiente' && r.fecha_respuesta && <small>{tp('{{estado}} el {{fecha}}', { estado: tp(r.estado), fecha: momento(r.fecha_respuesta) })}</small>}
        {acuerdo(r) && <small>{r.confirmada_en ? tp('{{estado}} el {{fecha}}', { estado: acuerdo(r), fecha: momento(r.confirmada_en) }) : acuerdo(r)}</small>}
      </span>],
    ]} />
  </section>;
}
