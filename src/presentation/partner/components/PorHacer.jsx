import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { fetchConversaciones } from '@/infrastructure/services/chat.service';
import { solicitudesCompatibles } from '@/infrastructure/services/encuentra.service';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { consejosDe } from '../consejos';

const TOPE = 100;

const pedirChats = () => fetchConversaciones().then(r => r?.conversaciones ?? null);
const pedirSolicitudes = () => solicitudesCompatibles({ pagina: 1, porPagina: TOPE }).then(r => {
  const sinOfrecer = r?.solicitudes?.filter(s => !s.ofrecidos).length;
  return sinOfrecer == null ? null : { cantidad: sinOfrecer, hayMas: r.paginacion?.total > TOPE };
});

function Cantidad({ valor, cargando, hayMas }) {
  return <strong className={valor > 0 ? 'ims-pendiente-si' : undefined}>
    {valor == null
      ? <>{cargando ? '…' : '—'}<span className="sr-only">{cargando ? 'Cargando' : 'No se pudo consultar'}</span></>
      : valor + (hayMas ? ' o más' : '')}
  </strong>;
}

// lo que espera una respuesta del partner y lo que puede mejorar en sus anuncios
export default function PorHacer({ cuartos }) {
  const { conversaciones: enVivo, setAbierto, verConversacion, volver } = useChat();
  const chats = useConsulta(pedirChats);
  const solicitudes = useConsulta(pedirSolicitudes);
  // el chat abierto se actualiza solo; lo consultado aqui distingue «no hay» de «no se pudo saber»
  const conversaciones = enVivo.length ? enVivo : chats.datos;
  const mios = conversaciones?.filter(c => c.soy_dueno);
  const reservas = mios?.filter(c => c.reserva_estado === 'Pendiente');
  const sinLeer = conversaciones?.reduce((total, c) => total + (c.sin_leer || 0), 0);
  const consejos = consejosDe(cuartos, mios);

  const abrirReservas = () => {
    if (reservas?.length) verConversacion(reservas[0].conversacion_id);
    else volver();
    setAbierto(true);
  };
  const abrirChat = () => { volver(); setAbierto(true); };
  const alDia = reservas?.length === 0 && sinLeer === 0 && solicitudes.datos?.cantidad === 0;
  const esperaChat = !conversaciones && chats.cargando;

  return <>
    <section className="ims-bloque ims-pendientes" aria-busy={esperaChat || solicitudes.cargando || undefined}>
      <h2>Por atender</h2>
      {alDia && <p>Todo está al día.</p>}
      <ul>
        <li><button type="button" onClick={abrirReservas}>
          <span>Reservas por responder</span><Cantidad valor={reservas?.length} cargando={esperaChat} /><FiChevronRight aria-hidden="true" />
        </button></li>
        <li><button type="button" onClick={abrirChat}>
          <span>Mensajes sin leer</span><Cantidad valor={sinLeer} cargando={esperaChat} /><FiChevronRight aria-hidden="true" />
        </button></li>
        <li><Link to="/IMS/encuentra">
          <span>Estudiantes que buscan un cuarto como el tuyo</span>
          <Cantidad valor={solicitudes.datos?.cantidad} cargando={solicitudes.cargando} hayMas={solicitudes.datos?.hayMas} /><FiChevronRight aria-hidden="true" />
        </Link></li>
      </ul>
    </section>
    <section className="ims-bloque ims-consejos">
      <h2>Para mejorar</h2>
      {consejos.length
        ? <ul>{consejos.map(({ id, titulo, texto }) => <li key={id}>
            <Link to={'/IMS/room/' + id}>
              <span><strong>{titulo}</strong>{texto}</span><FiChevronRight aria-hidden="true" />
            </Link>
          </li>)}</ul>
        : <p>Por ahora no vemos nada que corregir en tus anuncios.</p>}
    </section>
  </>;
}
