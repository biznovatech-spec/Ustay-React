import { useState } from 'react';
import { FiCheck } from 'react-icons/fi';
import { Button } from '@/presentation/components/common/Button';
import { fecha } from '@/presentation/components/supervision/comun';
import Registros from '@/presentation/components/supervision/Registros';
import { cancelarPlan, probarPremium } from '@/infrastructure/services/premium.service';
import { importe } from '@/shared/busqueda';
import ConfirmModal from '../ConfirmModal';
import { EstadoPremium, Fallo } from './piezas';
import { useEnvio, usePremium } from './contexto';
import { tp } from '@/i18n/panel';

const INCLUYE = [
  'Registra inquilinos que conseguiste por tu cuenta',
  'Anota cada pago y mira al instante cuánto falta',
  'Evita alquilar el mismo cuarto dos veces en las mismas fechas',
  'Lleva las reparaciones y su costo',
  'Revisa el calendario, los reportes y descárgalos para Excel',
];

export default function Plan() {
  const { plan, recargar } = usePremium();
  const { ocupado, error, enviar } = useEnvio();
  const [confirmar, preguntar] = useState(false);
  const cambiar = (tarea) => enviar(async () => { await tarea(); await recargar(); });
  const precio = importe(plan.precio, plan.moneda);

  if (plan.prueba_disponible) {
    return <section className="ims-superficie premium-oferta">
      <div>
        <h2>{tp('Lleva tus alquileres en un solo lugar')}</h2>
        <p>{tp('El primer mes es gratis. Después cuesta {{precio}} al mes.', { precio })}</p>
        <Button busy={ocupado} onClick={() => cambiar(probarPremium)}>{tp('Empezar mi mes gratis')}</Button>
        <small>{tp('No pedimos tarjeta ni se cobra nada al terminar.')}</small>
        <Fallo>{error}</Fallo>
      </div>
      <ul>{INCLUYE.map((texto) => <li key={texto}><FiCheck aria-hidden />{tp(texto)}</li>)}</ul>
    </section>;
  }

  return <div className="premium-pila">
    <section className="ims-superficie premium-caja">
      <div className="premium-fila"><h2>{tp('Tu plan')}</h2><EstadoPremium valor={plan.estado} /></div>
      <p>{plan.activo ? tp('Puedes usar todo hasta el {{fecha}}.', { fecha: fecha(plan.hasta) }) : tp('Terminó el {{fecha}}. Tus registros siguen aquí para consultarlos y descargarlos.', { fecha: fecha(plan.hasta) })}</p>
      <p className="premium-suave">{tp('Cuesta {{precio}} al mes. Por ahora lo activa el equipo de Viveaca: escríbenos desde Soporte.', { precio })}</p>
      <p className="premium-suave">{tp('Es distinto del alquiler que te pagan tus inquilinos y de la comisión por reservas hechas en Viveaca.')}</p>
      <div className="premium-botones">
        <Button to="/IMS/support" variant={plan.activo ? 'outline' : undefined}>{tp('Ir a Soporte')}</Button>
        {plan.activo && plan.estado !== 'cancelado' && <Button variant="ghost" onClick={() => preguntar(true)}>{tp('Cancelar plan')}</Button>}
        {plan.estado === 'cancelado' && <Button busy={ocupado} onClick={() => cambiar(() => cancelarPlan(false))}>{tp('Seguir con mi plan')}</Button>}
      </div>
      <Fallo>{error}</Fallo>
    </section>
    <Registros consulta={{ datos: { items: plan.historial } }} titulo={tp('Historial del plan')} clave="periodo_id" columnas={[
      [tp('Periodo'), (p) => fecha(p.inicio) + ' – ' + fecha(p.fin)],
      [tp('Tipo'), (p) => tp(p.tipo === 'prueba' ? 'Mes gratis' : 'Mensual')],
      [tp('Precio'), (p) => importe(p.precio, p.moneda), 'ims-tabla-cifra'],
    ]} />
    <ConfirmModal visible={confirmar} onClose={() => preguntar(false)} title={tp('¿Cancelar tu plan?')} confirmLabel={tp('Cancelar plan')}
      message={tp('Podrás usarlo hasta el {{fecha}}. Después solo podrás consultar tus registros.', { fecha: fecha(plan.hasta) })}
      onConfirm={() => { preguntar(false); cambiar(() => cancelarPlan(true)); }} />
  </div>;
}
