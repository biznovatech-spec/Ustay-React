import { useState } from 'react';
import { FiCreditCard, FiHelpCircle, FiList } from 'react-icons/fi';
import { fetchPlanesPromocion } from '@/infrastructure/services/puntos.service';
import Cuenta from '@/presentation/components/common/Cuenta';
import '../ims.css';
import { regionActiva } from '@/i18n';
import { tp } from '@/i18n/panel';

const fecha = (valor) =>
  valor ? new Date(valor).toLocaleDateString(regionActiva(), { day: 'numeric', month: 'long', timeZone: 'America/Lima' }) : '—';

export default function PointsHeader({ saldo, abrir }) {
  const [ayuda, mostrar] = useState('');
  const [planes, guardar] = useState('');

  async function consultarPlanes() {
    mostrar(ayuda === 'planes' ? '' : 'planes');
    if (ayuda === 'planes') return;
    try {
      const datos = await fetchPlanesPromocion();
      guardar(
        datos.planes
          .map((p) => tp('{{nombre}} · {{dias}} días por {{puntos}} puntos', { nombre: p.nombre, dias: p.duracion_dias, puntos: p.costo_puntos }))
          .join('   /   ') || tp('Sin planes disponibles.')
      );
    } catch {
      guardar(tp('No se pudieron consultar los planes. Inténtalo de nuevo.'));
    }
  }

  return (
    <section className="ims-puntos" aria-label={tp('Sistema de puntos')}>
      <div className="ims-puntos-fila">
        <div className="ims-puntos-saldo">
          {saldo.error ? (
            <button data-variant="outline" className="ui-button" onClick={saldo.recargar}>{tp('Reintentar saldo')}</button>
          ) : (
            <p>{tp('Tu saldo')}<strong>{saldo.cargando ? '…' : <Cuenta valor={saldo.puntos} />}<small>{tp('puntos')}</small></strong></p>
          )}
          <button data-variant="outline" className="ui-button" onClick={() => abrir('recargas')}>
            <FiList size={16} />{tp('Ver historial')}
          </button>
        </div>

        <div className="ims-puntos-datos">
          <div>
            <h3>{tp('Cuánto cuestan')}</h3>
            <div className="ims-puntos-tarifa">
              <span>S/ 15.00 = <strong>{tp('30 puntos')}</strong></span>
              <span>S/ 5.00 = <strong>{tp('10 puntos')}</strong></span>
            </div>
          </div>
          <div className="ims-puntos-ayuda">
            <button aria-expanded={ayuda === 'uso'} onClick={() => mostrar(ayuda === 'uso' ? '' : 'uso')}>
              <FiHelpCircle />{tp('¿Para qué sirven los puntos?')}
            </button>
            <button aria-expanded={ayuda === 'planes'} onClick={consultarPlanes}>
              <FiHelpCircle />{tp('¿Qué planes hay?')}
            </button>
          </div>
        </div>

        <div className="ims-puntos-depositar">
          <button className="ui-button" onClick={() => abrir('recargar')}>
            <FiCreditCard size={16} />{tp('Recargar puntos')}
          </button>
          <small>{tp('Última recarga · {{fecha}}', { fecha: fecha(saldo.ultimaRecarga) })}</small>
        </div>
      </div>

      {ayuda && (
        <p role="status" className="ims-puntos-nota">
          {ayuda === 'planes'
            ? planes || tp('Consultando planes…')
            : tp('Usa tus puntos para destacar un cuarto o renovar su promoción desde la columna Opciones.')}
        </p>
      )}
    </section>
  );
}
