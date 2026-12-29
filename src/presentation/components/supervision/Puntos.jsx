import { useState } from 'react';
import { api } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { useHecho } from '@/presentation/hooks/useHecho';
import BuscarPartner from './BuscarPartner';
import { Ajustes } from './listados';
import { acceso, campo } from './comun';
import { tp } from '@/i18n/panel';

export default function Puntos() {
  const conClave = useClaveOperacion();
  const [partner, elegir] = useState(null);
  const [version, refrescar] = useState(0);
  const [estado, setEstado] = useState({});
  const [hecho, celebrar] = useHecho();
  async function guardar(e) {
    e.preventDefault();
    if (estado.guardando) return;
    if (!partner) return setEstado({ error: tp('Busca al partner y elígelo de la lista.') });
    const formulario = e.currentTarget;
    const d = new FormData(formulario);
    setEstado({ guardando: true });
    try {
      await api.post('/ims/admin/puntos', conClave({
        partner_id: partner.partner_id, puntos: Number(d.get('puntos')), motivo: d.get('motivo'),
      }, version), acceso);
      formulario.reset();
      elegir(null);
      refrescar(v => v + 1);
      celebrar();
      setEstado({ aviso: tp('Ajuste registrado para {{nombre}}.', { nombre: partner.nombre }) });
    } catch (error) {
      setEstado({ error: error.message });
    }
  }
  return <div className="space-y-6">
    <form onSubmit={guardar} className="ims-superficie grid justify-items-start gap-5 p-6">
      <div>
        <h2 className="text-lg font-semibold">{tp('Ajustar el saldo de un partner')}</h2>
        <p className="text-sm text-slate-600">{tp('Escribe un número positivo para sumar puntos o uno negativo para descontarlos.')}</p>
      </div>
      <div className="ims-ajuste">
        <BuscarPartner elegido={partner} elegir={p => { setEstado({}); elegir(p); }} />
        <label className="grid gap-1 text-sm font-semibold">{tp('Puntos')}<input className={campo} name="puntos" type="number" min="-100000" max="100000" required /></label>
        <label className="grid gap-1 text-sm font-semibold">{tp('Motivo')}<input className={campo} name="motivo" maxLength={250} required /></label>
      </div>
      <Button type="submit" disabled={estado.guardando} hecho={hecho && tp('Registrado')}>{tp('Registrar ajuste')}</Button>
      {estado.aviso && <p role="status">{estado.aviso}</p>}
      {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    </form>
    <Ajustes version={version} />
  </div>;
}
