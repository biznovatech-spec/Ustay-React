import { Link } from 'react-router-dom';
import Cuenta from '@/presentation/components/common/Cuenta';

const suma = (cuartos, campo) => cuartos.reduce((total, c) => total + (c[campo] ?? 0), 0);
const decimal = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// tres cifras sin caja: que hay libre, quien mira y que opinan
export default function Cifras({ cuartos }) {
  const libres = cuartos.filter(c => c.disponibilidad === 1).length;
  const vistas = suma(cuartos, 'vistas');
  const semana = cuartos.some(c => c.vistas_semana != null) ? suma(cuartos, 'vistas_semana') : null;
  const resenas = suma(cuartos, 'resenas');
  const promedio = resenas && cuartos.reduce((total, c) => total + (Number(c.promedio) || 0) * c.resenas, 0) / resenas;
  return <ul className="inicio-cifras" aria-label="Tus cifras">
    <li><Link to="/IMS/room">
      <strong><Cuenta valor={libres} /></strong><span>de {cuartos.length} {cuartos.length === 1 ? 'cuarto disponible' : 'cuartos disponibles'}</span>
    </Link></li>
    <li><a href="#cuartos">
      <strong><Cuenta valor={semana ?? vistas} /></strong>
      <span>{(semana ?? vistas) === 1 ? 'vista' : 'vistas'}{semana === null ? ' en tus cuartos' : ' esta semana'}</span>
      {semana !== null && <small>{vistas} en total</small>}
    </a></li>
    <li><a href="#cuartos">
      <strong>{resenas ? <Cuenta valor={promedio} escribir={decimal.format} /> : '—'}</strong>
      <span>{resenas ? 'de 5 en ' + resenas + (resenas === 1 ? ' reseña' : ' reseñas') : 'Todavía sin reseñas'}</span>
    </a></li>
  </ul>;
}
