import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import Registros, { Ficha } from './Registros';
import { acceso, campo, momento } from './comun';

const ESTADOS = { Pendiente: ['Por responder', 'espera'], Aceptada: ['Aceptada', 'si'], Rechazada: ['Rechazada', 'no'], Cancelada: ['Cancelada', 'neutro'] };
const ACUERDOS = { pendiente: 'Falta que el estudiante responda', cambios_solicitados: 'El estudiante pidió cambios', confirmada: 'Condiciones confirmadas' };
const acuerdo = r => ACUERDOS[r.acuerdo] ?? (r.estado === 'Aceptada' ? 'Aún sin propuesta' : null);

// solo se consulta: aceptar, rechazar y acordar es cosa del partner y del estudiante
export default function Reservas() {
  const [estado, filtrar] = useState('');
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/reservas' + consultaDe(p), acceso), []), { parametros: { estado } });
  return <section className="space-y-5">
    <label className="grid w-fit gap-1 text-sm font-semibold">Estado<select className={campo} value={estado} onChange={e => filtrar(e.target.value)}>
      <option value="">Todos</option>{Object.entries(ESTADOS).map(([clave, [nombre]]) => <option key={clave} value={clave}>{nombre}</option>)}
    </select></label>
    <Registros consulta={consulta} titulo="Reservas" clave="reserva_id" vacio={'No hay reservas' + (estado && ' con ese estado') + '.'} columnas={[
      ['Cuarto', r => <Ficha titulo={r.cuarto || 'Sin nombre'}>{r.propiedad}</Ficha>],
      ['Estudiante', r => r.estudiante],
      ['Partner', r => r.partner],
      ['Pedida', r => momento(r.fecha_solicitud)],
      ['Estado', r => <span className="ims-avance">
        <span className={'ims-estado ims-estado-' + (ESTADOS[r.estado]?.[1] ?? 'neutro')}>{ESTADOS[r.estado]?.[0] ?? r.estado}</span>
        {r.estado !== 'Pendiente' && r.fecha_respuesta && <small>{r.estado} el {momento(r.fecha_respuesta)}</small>}
        {acuerdo(r) && <small>{acuerdo(r)}{r.confirmada_en && ' el ' + momento(r.confirmada_en)}</small>}
      </span>],
    ]} />
  </section>;
}
