import { useCallback, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { Paginator } from '@/presentation/components/common/Paginator';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import EstadoCarga from './EstadoCarga';
import Estado from './Estado';
import { acceso, campo, cifra, momento } from './comun';
import { tp } from '@/i18n/panel';

const ESTADOS = { Pendiente: 'Por confirmar', Acreditada: 'Acreditada', Rechazada: 'Rechazada', Anulada: 'Anulada' };
const soles = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2 });

export default function Recargas() {
  const [filtro, filtrar] = useState('');
  const consulta = usePaginado(useCallback(p => api.get('/ims/admin/recargas' + consultaDe(p), acceso), []), { parametros: { estado: filtro } });
  const [estado, setEstado] = useState({});
  // que fila pidio anular: el motivo solo se escribe en esa, no en todas
  const [anulando, setAnulando] = useState(null);

  async function resolver(e, id) {
    e.preventDefault();
    if (estado.ocupado) return;
    const decision = e.nativeEvent.submitter.value;
    const referencia = new FormData(e.currentTarget).get('referencia').trim();
    if (decision === 'Acreditada' && !referencia) return setEstado({ id, error: tp('Escribe la referencia del pago para acreditar.') });
    setEstado({ ocupado: true });
    try {
      await api.put('/ims/admin/recargas/' + id, { estado: decision, referencia: referencia || undefined }, acceso);
      await consulta.recargar();
      setEstado({ aviso: decision === 'Acreditada' ? tp('Recarga acreditada.') : tp('Recarga rechazada.') });
    } catch (error) { setEstado({ id, error: error.message }); }
  }

  async function anular(e, id) {
    e.preventDefault();
    if (estado.ocupado) return;
    const motivo = new FormData(e.currentTarget).get('motivo').trim();
    if (!motivo) return setEstado({ id, error: tp('Escribe por qué se anula esta recarga.') });
    setEstado({ ocupado: true });
    try {
      const { recarga } = await api.put('/ims/admin/recargas/' + id + '/anular', { motivo }, acceso);
      await consulta.recargar();
      setAnulando(null);
      setEstado({ aviso: tp('Recarga anulada. El partner queda con {{puntos}} puntos.', { puntos: cifra(recarga.saldo) }) });
    } catch (error) { setEstado({ id, error: error.message }); }
  }

  const items = consulta.datos?.items;
  return <section className="space-y-5">
    <label className="grid w-fit gap-1 text-sm font-semibold">{tp('Estado')}<select className={campo} value={filtro} onChange={e => { setEstado({}); setAnulando(null); filtrar(e.target.value); }}>
      <option value="">{tp('Todas')}</option>{Object.entries(ESTADOS).map(([clave, nombre]) => <option key={clave} value={clave}>{tp(nombre)}</option>)}
    </select></label>
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {consulta.error || !items ? <EstadoCarga consulta={consulta} /> : items.length ? <>
      <ul className="ims-superficie ims-recargas" aria-busy={consulta.cargando || undefined}>{items.map(r => <li key={r.recarga_id}>
        <div>
          <h3>{r.nombre}</h3>
          <p>{momento(r.fecha_recarga)}{r.origen === 'Prueba' && ' · ' + tp('De prueba')}{r.referencia_pago && ' · ' + tp('Referencia {{numero}}', { numero: r.referencia_pago })}</p>
          {r.motivo_anulacion && <p>{tp('Anulada: {{motivo}}', { motivo: r.motivo_anulacion })}</p>}
        </div>
        <p className="ims-recargas-monto"><strong>S/ {soles.format(r.monto_soles)}</strong>{tp('{{puntos}} puntos', { puntos: cifra(r.puntos_obtenidos) })}</p>
        <Estado valor={r.estado}>{tp(ESTADOS[r.estado])}</Estado>
        {r.estado === 'Pendiente' && <form onSubmit={e => resolver(e, r.recarga_id)}>
          <label className="grid gap-1 text-sm font-semibold">{tp('Referencia del pago')}<input className={campo} name="referencia" maxLength={80} placeholder={tp('Número de operación')} /></label>
          <Button type="submit" value="Acreditada" variant="outline" disabled={estado.ocupado}>{tp('Acreditar')}</Button>
          <Button type="submit" value="Rechazada" variant="ghost" disabled={estado.ocupado}>{tp('Rechazar')}</Button>
          {estado.error && estado.id === r.recarga_id && <p role="alert" className="text-red-700">{estado.error}</p>}
        </form>}
        {r.estado === 'Acreditada' && (anulando === r.recarga_id
          ? <form onSubmit={e => anular(e, r.recarga_id)}>
            <label className="grid gap-1 text-sm font-semibold">{tp('Motivo de la anulación')}<input className={campo} name="motivo" maxLength={200} autoFocus placeholder={tp('Por qué se retiran estos puntos')} /></label>
            <p>{tp('Se retiran {{puntos}} puntos. La recarga queda en el historial como anulada.', { puntos: cifra(r.puntos_obtenidos) })}</p>
            <Button type="submit" variant="outline" disabled={estado.ocupado}>{tp('Anular recarga')}</Button>
            <Button type="button" variant="ghost" onClick={() => { setAnulando(null); setEstado({}); }}>{tp('Cancelar')}</Button>
            {estado.error && estado.id === r.recarga_id && <p role="alert" className="text-red-700">{estado.error}</p>}
          </form>
          : <Button type="button" variant="ghost" className="ims-recargas-anular" onClick={() => { setAnulando(r.recarga_id); setEstado({}); }}>{tp('Anular')}</Button>)}
      </li>)}</ul>
      <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
    </> : <p role="status">{filtro ? tp('No hay recargas con ese estado.') : tp('No hay recargas.')}</p>}
  </section>;
}
