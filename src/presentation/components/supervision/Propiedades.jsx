import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Paginator } from '@/presentation/components/common/Paginator';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import EstadoCarga from './EstadoCarga';
import Estado from './Estado';
import { acceso, campo } from './comun';

const pedirInspectores = () => api.get('/ims/admin/inspectores', acceso);

// asignar es opcional: lo que queda abierto lo toma cualquier inspector
export default function Propiedades() {
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/propiedades' + consultaDe(p), acceso), []));
  const { datos: equipo } = useConsulta(pedirInspectores);
  const [estado, setEstado] = useState({});
  const inspectores = equipo?.inspectores ?? [];
  async function asignar(propiedad, valor) {
    const id = propiedad.propiedad_id;
    const nombre = propiedad.nombre || 'La propiedad ' + id;
    setEstado({ ocupado: id });
    try {
      await api.put('/ims/admin/propiedades/' + id + '/inspector', { inspector_id: valor ? Number(valor) : null }, acceso);
      await consulta.recargar();
      const quien = inspectores.find(i => i.usuario_id === Number(valor))?.nombre;
      setEstado({ aviso: quien ? nombre + ' la revisará ' + quien + '.' : nombre + ' la puede revisar cualquier inspector.' });
    } catch (error) { setEstado({ error: error.message }); }
  }
  const items = consulta.datos?.items ?? [];
  return <section className="space-y-5">
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    <EstadoCarga consulta={consulta} />
    {!consulta.cargando && !consulta.error && (items.length ? <>
      <div className="ims-tabla ims-tabla-media"><div className="overflow-x-auto" role="region" aria-label="Propiedades" tabIndex={0}>
        <table>
          <thead><tr>
            <th scope="col">ID</th><th scope="col">Propiedad</th><th scope="col">Zona</th>
            <th scope="col" className="ims-tabla-cifra">Pisos</th><th scope="col" className="ims-tabla-cifra">Cuartos</th>
            <th scope="col">Verificación</th><th scope="col">Quién la revisa</th>
          </tr></thead>
          <tbody>{items.map(p => <tr key={p.propiedad_id}>
            <td className="ims-tabla-id">{p.propiedad_id}</td>
            <td className="font-medium">{p.nombre || 'Sin nombre'}</td>
            <td>{p.zona || '—'}</td>
            <td className="ims-tabla-cifra">{p.n_pisos ?? '—'}</td>
            <td className="ims-tabla-cifra">{p.cuartos}</td>
            <td><Estado valor={p.estado_verificacion} /></td>
            <td>{p.por_verificar ? <select className={campo} aria-label={'Quién revisa ' + (p.nombre || 'la propiedad ' + p.propiedad_id)}
              value={p.inspector_id ?? ''} disabled={!equipo || estado.ocupado === p.propiedad_id} onChange={e => asignar(p, e.target.value)}>
              <option value="">Cualquiera</option>
              {inspectores.filter(i => i.usuario_id !== p.partner_id).map(i => <option key={i.usuario_id} value={i.usuario_id}>{i.nombre}</option>)}
            </select> : '—'}</td>
          </tr>)}</tbody>
        </table>
      </div></div>
      <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
    </> : <p role="status">No hay propiedades registradas.</p>)}
  </section>;
}
