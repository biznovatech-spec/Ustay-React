import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Paginator } from '@/presentation/components/common/Paginator';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import EstadoCarga from './EstadoCarga';
import { acceso, campo, momento } from './comun';

const ESTADOS = { Pendiente: ['Por responder', 'espera'], Aceptada: ['Aceptada', 'si'], Rechazada: ['Rechazada', 'no'], Cancelada: ['Cancelada', 'neutro'] };
const ACUERDOS = { pendiente: 'Falta que el estudiante responda', cambios_solicitados: 'El estudiante pidió cambios', confirmada: 'Condiciones confirmadas' };

// solo se consulta: aceptar, rechazar y acordar es cosa del partner y del estudiante
export default function Reservas() {
  const [estado, filtrar] = useState('');
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/reservas' + consultaDe(p), acceso), []), { parametros: { estado } });
  const items = consulta.datos?.items ?? [];
  const acuerdo = r => ACUERDOS[r.acuerdo] ?? (r.estado === 'Aceptada' ? 'Aún sin propuesta' : '—');
  return <section className="space-y-5">
    <label className="grid w-fit gap-1 text-sm font-semibold">Estado<select className={campo} value={estado} onChange={e => filtrar(e.target.value)}>
      <option value="">Todos</option>{Object.entries(ESTADOS).map(([clave, [nombre]]) => <option key={clave} value={clave}>{nombre}</option>)}
    </select></label>
    <EstadoCarga consulta={consulta} />
    {!consulta.cargando && !consulta.error && (items.length ? <>
      <div className="ims-tabla ims-tabla-media"><div className="overflow-x-auto" role="region" aria-label="Reservas" tabIndex={0}>
        <table>
          <thead><tr>{['ID', 'Cuarto', 'Estudiante', 'Partner', 'Pedida', 'Estado', 'Acuerdo'].map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>{items.map(r => <tr key={r.reserva_id}>
            <td className="ims-tabla-id">{r.reserva_id}</td>
            <td><span className="font-medium">{r.cuarto || 'Sin nombre'}</span>{r.propiedad && <small className="block text-[#66666d]">{r.propiedad}</small>}</td>
            <td>{r.estudiante}</td>
            <td>{r.partner}</td>
            <td>{momento(r.fecha_solicitud)}</td>
            <td><span className={'ims-estado ims-estado-' + (ESTADOS[r.estado]?.[1] ?? 'neutro')}>{ESTADOS[r.estado]?.[0] ?? r.estado}</span></td>
            <td>{acuerdo(r)}{r.confirmada_en && <small className="block text-[#66666d]">{momento(r.confirmada_en)}</small>}</td>
          </tr>)}</tbody>
        </table>
      </div></div>
      <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
    </> : <p role="status">No hay reservas{estado && ' con ese estado'}.</p>)}
  </section>;
}
