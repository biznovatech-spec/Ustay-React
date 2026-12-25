import { useState } from 'react';
import { Button } from '@/presentation/components/common/Button';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import ConfirmModal from '@/presentation/partner/components/ConfirmModal';
import { EstadoPremium } from '@/presentation/partner/components/premium/piezas';
import { activarPremium, listarPremium, terminarPremium } from '@/infrastructure/services/premium.service';
import Registros, { Ficha } from './Registros';
import { campo, fecha } from './comun';
import { cuantos, tp } from '@/i18n/panel';

// el plan se activa a mano mientras no exista un cobro de la suscripcion. Aqui no se ven inquilinos ni cobros
export default function Premium() {
  const [filtros, filtrar] = useState({});
  const [estado, setEstado] = useState({});
  const [accion, preguntar] = useState(null);
  const conClave = useClaveOperacion();
  const consulta = usePaginado(listarPremium, { parametros: filtros });

  async function confirmar() {
    const { partner, meses } = accion;
    preguntar(null);
    setEstado({ ocupado: true });
    try {
      if (meses) await activarPremium(partner.partner_id, conClave({ meses }, partner.partner_id + partner.hasta));
      else await terminarPremium(partner.partner_id);
      await consulta.recargar();
      setEstado({ aviso: meses ? tp('Plan activado para {{nombre}}.', { nombre: partner.nombre }) : tp('Plan terminado para {{nombre}}.', { nombre: partner.nombre }) });
    } catch (e) { setEstado({ error: e.message }); }
  }

  return <section className="space-y-5">
    <form className="flex flex-wrap items-end gap-3" role="search" onSubmit={(e) => { e.preventDefault(); filtrar(Object.fromEntries(new FormData(e.currentTarget))); }}>
      <label className="grid gap-1 text-sm font-semibold">{tp('Buscar')}<input className={campo} name="buscar" type="search" maxLength={120} placeholder={tp('Nombre o correo')} /></label>
      <Button type="submit" variant="outline">{tp('Buscar')}</Button>
    </form>
    {estado.aviso && <p role="status" className="text-verde">{estado.aviso}</p>}
    {estado.error && <p role="alert">{estado.error}</p>}
    <Registros consulta={consulta} titulo={tp('Planes Premium')} clave="partner_id" vacio={tp('No hay partners con ese nombre o correo.')} columnas={[
      [tp('Partner'), (p) => <Ficha titulo={p.nombre}>{p.correo}</Ficha>],
      [tp('Plan'), (p) => <EstadoPremium valor={p.estado} />],
      [tp('Hasta'), (p) => (p.hasta ? fecha(p.hasta) : undefined)],
      [tp('Acciones'), (p) => <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); preguntar({ partner: p, meses: Number(new FormData(e.currentTarget).get('meses')) }); }}>
        <select name="meses" className={campo} aria-label={tp('Meses para {{nombre}}', { nombre: p.nombre })}>{[1, 3, 6, 12].map((n) => <option key={n} value={n}>{cuantos(n, '{{n}} mes', '{{n}} meses')}</option>)}</select>
        <Button type="submit" size="sm" variant="outline" disabled={estado.ocupado}>{p.activo ? tp('Ampliar') : tp('Activar')}</Button>
        {p.activo && <Button size="sm" variant="ghost" disabled={estado.ocupado} onClick={() => preguntar({ partner: p })}>{tp('Terminar')}</Button>}
      </form>],
    ]} />
    <ConfirmModal visible={Boolean(accion)} onClose={() => preguntar(null)} onConfirm={confirmar}
      title={accion?.meses ? tp('¿Activar Premium?') : tp('¿Terminar el plan?')}
      confirmLabel={accion?.meses ? tp('Activar') : tp('Terminar')}
      message={accion && (accion.meses
        ? tp('{{nombre}} tendrá {{meses}} más. No se cobra nada desde aquí: confirma antes que pagó.', { nombre: accion.partner.nombre, meses: cuantos(accion.meses, '{{n}} mes', '{{n}} meses') })
        : tp('{{nombre}} podrá consultar sus registros, pero no hacer cambios.', { nombre: accion.partner.nombre }))} />
  </section>;
}
