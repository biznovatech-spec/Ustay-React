import { useState } from 'react';
import { FiCreditCard, FiHelpCircle, FiList } from 'react-icons/fi';
import { fetchPlanesPromocion } from '@/infrastructure/services/puntos.service';
import Cuenta from '@/presentation/components/common/Cuenta';
import '../ims.css';

const fecha = (valor) =>
  valor ? new Date(valor).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', timeZone: 'America/Lima' }) : '—';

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
          .map((p) => p.nombre + ' · ' + p.duracion_dias + ' días por ' + p.costo_puntos + ' puntos')
          .join('   /   ') || 'Sin planes disponibles.'
      );
    } catch {
      guardar('No se pudieron consultar los planes. Inténtalo de nuevo.');
    }
  }

  return (
    <section className="ims-puntos" aria-label="Sistema de puntos">
      <div className="ims-puntos-fila">
        <div className="ims-puntos-saldo">
          {saldo.error ? (
            <button data-variant="outline" className="ui-button" onClick={saldo.recargar}>Reintentar saldo</button>
          ) : (
            <p>Tu saldo<strong>{saldo.cargando ? '…' : <Cuenta valor={saldo.puntos} />}<small>puntos</small></strong></p>
          )}
          <button data-variant="outline" className="ui-button" onClick={() => abrir('recargas')}>
            <FiList size={16} />Ver historial
          </button>
        </div>

        <div className="ims-puntos-datos">
          <div>
            <h3>Cuánto cuestan</h3>
            <div className="ims-puntos-tarifa">
              <span>S/ 15.00 = <strong>30 puntos</strong></span>
              <span>S/ 5.00 = <strong>10 puntos</strong></span>
            </div>
          </div>
          <div className="ims-puntos-ayuda">
            <button aria-expanded={ayuda === 'uso'} onClick={() => mostrar(ayuda === 'uso' ? '' : 'uso')}>
              <FiHelpCircle />¿Para qué sirven los puntos?
            </button>
            <button aria-expanded={ayuda === 'planes'} onClick={consultarPlanes}>
              <FiHelpCircle />¿Qué planes hay?
            </button>
          </div>
        </div>

        <div className="ims-puntos-depositar">
          <button className="ui-button" onClick={() => abrir('recargar')}>
            <FiCreditCard size={16} />Recargar puntos
          </button>
          <small>Última recarga · {fecha(saldo.ultimaRecarga)}</small>
        </div>
      </div>

      {ayuda && (
        <p role="status" className="ims-puntos-nota">
          {ayuda === 'planes'
            ? planes || 'Consultando planes…'
            : 'Usa tus puntos para destacar un cuarto o renovar su promoción desde la columna Opciones.'}
        </p>
      )}
    </section>
  );
}
