import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { fotoPublica } from '@/shared/fotos';
import Registros, { Ficha } from './Registros';
import Estado from './Estado';
import { acceso, campo, cifra, nombrePropiedad } from './comun';

const pedirInspectores = () => api.get('/ims/admin/inspectores', acceso);
const ESTADOS = { pendientes: 'Por verificar', verificadas: 'Verificadas', otras: 'Rechazadas o sin enviar' };

// asignar es opcional: lo que queda abierto lo toma cualquier inspector
export default function Propiedades() {
  const [filtros, filtrar] = useState({});
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/propiedades' + consultaDe(p), acceso), []), { parametros: filtros });
  const { datos: equipo } = useConsulta(pedirInspectores);
  const [estado, setEstado] = useState({});
  const inspectores = equipo?.inspectores ?? [];
  async function asignar(propiedad, valor) {
    const id = propiedad.propiedad_id;
    const nombre = nombrePropiedad(propiedad);
    setEstado({ ocupado: id });
    try {
      await api.put('/ims/admin/propiedades/' + id + '/inspector', { inspector_id: valor ? Number(valor) : null }, acceso);
      await consulta.recargar();
      const quien = inspectores.find(i => i.usuario_id === Number(valor))?.nombre;
      setEstado({ aviso: quien ? nombre + ' la revisará ' + quien + '.' : nombre + ' la puede revisar cualquier inspector.' });
    } catch (error) { setEstado({ error: error.message }); }
  }
  const revisor = p => p.por_verificar ? <select className={campo} aria-label={'Quién revisa ' + nombrePropiedad(p)}
    value={p.inspector_id ?? ''} disabled={!equipo || estado.ocupado === p.propiedad_id} onChange={e => asignar(p, e.target.value)}>
    <option value="">Cualquiera</option>
    {inspectores.filter(i => i.usuario_id !== p.partner_id).map(i => <option key={i.usuario_id} value={i.usuario_id}>{i.nombre}</option>)}
  </select> : undefined;
  return <section className="space-y-5">
    <form className="flex flex-wrap items-end gap-3" role="search" onSubmit={e => { e.preventDefault(); setEstado({}); filtrar(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <label className="grid gap-1 text-sm font-semibold">Buscar<input className={campo} name="buscar" type="search" maxLength={120} placeholder="Dirección, zona o partner" /></label>
      <fieldset className="ims-opciones"><legend>Verificación</legend>
        {[['', 'Todas'], ...Object.entries(ESTADOS)].map(([clave, nombre]) => <label key={clave}>
          <input type="radio" name="estado" value={clave} checked={(filtros.estado ?? '') === clave} onChange={() => filtrar(f => ({ ...f, estado: clave }))} />{nombre}
        </label>)}
      </fieldset>
      <Button type="submit">Buscar</Button>
    </form>
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    <Registros consulta={consulta} titulo="Propiedades" clave="propiedad_id" vacio="No hay propiedades con esos filtros." columnas={[
      ['Propiedad', p => <Ficha foto={fotoPublica(p.foto, p.propiedad_id)} titulo={nombrePropiedad(p)}>
        {[p.nombre && p.direccion, p.zona].filter(Boolean).join(' · ')}</Ficha>],
      ['Partner', p => p.partner],
      ['Cuartos', p => cifra(p.cuartos), 'ims-tabla-cifra'],
      ['Verificación', p => <Estado valor={p.estado_verificacion} />],
      ['Quién la revisa', revisor],
    ]} />
  </section>;
}
