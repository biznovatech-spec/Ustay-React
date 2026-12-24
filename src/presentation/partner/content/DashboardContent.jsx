import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { fetchDashboard } from '@/infrastructure/services/partner.service';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import Bienvenida from '../components/inicio/Bienvenida';
import Cifras from '../components/inicio/Cifras';
import Consejos from '../components/inicio/Consejos';
import TusCuartos from '../components/inicio/TusCuartos';
import { useAvisos } from '../components/inicio/useAvisos';
import habitacion from '../habitacion.webp';
import '../ims.css';
import '../dashboard.css';

function Empezar({ propiedades }) {
  return <section className="ims-bloque ims-empezar">
    <h2>{propiedades ? 'Registra tu primer cuarto' : 'Registra tu primera propiedad'}</h2>
    <p>{propiedades ? 'Aquí verás su disponibilidad, visitas y reseñas.' : 'Cuando esté verificada, podrás publicar tus cuartos.'}</p>
    <Link className="ui-button" to={propiedades ? '/IMS/room' : '/IMS/property'}>Empezar <FiArrowRight /></Link>
    <img src={habitacion} alt="" />
  </section>;
}

// primero lo que alguien espera de el; despues, como van sus cuartos
export default function Dashboard() {
  const { datos, cargando, error, recargar } = useConsulta(useCallback(() => fetchDashboard(), []));
  const { avisos, mios, cargando: revisando } = useAvisos();
  const vacio = datos && !datos.cuartos.length;

  return (
    <main className="ims-panel ims-panel-cuerpo">
      <Bienvenida avisos={avisos} cargando={revisando} texto={vacio && !avisos.length ? 'Te damos la bienvenida a tu panel.' : undefined} />
      {vacio ? <Empezar propiedades={datos.propiedades} /> : datos ? <>
        <Cifras cuartos={datos.cuartos} />
        <Consejos cuartos={datos.cuartos} chats={mios} />
        <TusCuartos cuartos={datos.cuartos} />
      </> : <div className="ims-verifica-vacio" role="status">
        {cargando || !error ? 'Cargando tus cuartos…'
          : <>No se pudieron cargar tus cuartos. <button type="button" className="font-medium text-teja underline underline-offset-4" onClick={recargar}>Reintentar</button></>}
      </div>}
    </main>
  );
}
