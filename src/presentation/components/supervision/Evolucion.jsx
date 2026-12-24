import { useState } from 'react';
import { diaDePeru } from '@/shared/fechas';
import { comparar } from './comparar';
import { regionActiva } from '@/i18n';
import { tp } from '@/i18n/panel';

const fecha = dia => new Date(dia + 'T12:00:00Z').toLocaleDateString(regionActiva(), { day: 'numeric', month: 'short', timeZone: 'UTC' });

// los cuartos disponibles dia a dia; el de hoy es la cifra que ya se ve arriba
export default function Evolucion({ dias, actual }) {
  const [cerca, marcar] = useState(null);
  if (!dias) return null;
  const hoy = diaDePeru(new Date());
  const puntos = [...dias.filter(d => d.dia < hoy).map(d => [d.dia, d.cuartos_disponibles]), [hoy, actual]];
  if (puntos.length < 2) return <p>{tp('El historial empezó hoy. Desde mañana verás cómo cambia.')}</p>;

  const valores = puntos.map(([, v]) => v);
  const aire = Math.max(1, Math.max(...valores) * .05);
  const [bajo, alto] = [Math.min(...valores) - aire, Math.max(...valores) + aire];
  const [inicio, fin] = [Date.parse(puntos[0][0]), Date.parse(hoy)];
  const lugar = ([dia, valor]) => [(Date.parse(dia) - inicio) / (fin - inicio) * 100, 100 - (valor - bajo) / (alto - bajo) * 100];
  const trazo = puntos.map(p => lugar(p).join(',')).join(' ');
  const elegido = puntos[cerca ?? puntos.length - 1] ?? puntos.at(-1);
  const [x, y] = lugar(elegido);

  function mover(e) {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const donde = (e.clientX - left) / width * 100;
    const distancia = p => Math.abs(lugar(p)[0] - donde);
    marcar(puntos.reduce((mejor, p, i) => distancia(p) < distancia(puntos[mejor]) ? i : mejor, 0));
  }
  return <div className="ims-evolucion">
    <p><strong>{comparar(actual, dias[0], 'cuartos_disponibles')}</strong><span>{fecha(elegido[0])} · {elegido[1]}</span></p>
    <div className="ims-evolucion-plano" aria-hidden="true" onPointerMove={mover} onPointerLeave={() => marcar(null)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <polygon points={'0,100 ' + trazo + ' 100,100'} />
        <polyline points={trazo} vectorEffect="non-scaling-stroke" />
      </svg>
      {cerca !== null && <i style={{ left: x + '%' }} />}
      <b style={{ left: x + '%', top: y + '%' }} />
    </div>
    <table className="sr-only"><caption>{tp('Cuartos disponibles por día')}</caption>
      <tbody>{puntos.map(([dia, valor]) => <tr key={dia}><th scope="row">{fecha(dia)}</th><td>{valor}</td></tr>)}</tbody>
    </table>
  </div>;
}
