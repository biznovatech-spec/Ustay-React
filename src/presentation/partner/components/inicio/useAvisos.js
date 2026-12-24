import { fetchConversaciones } from '@/infrastructure/services/chat.service';
import { solicitudesCompatibles } from '@/infrastructure/services/encuentra.service';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useConsulta } from '@/presentation/hooks/useConsulta';

const TOPE = 100;

const pedirChats = () => fetchConversaciones().then(r => r?.conversaciones ?? null);
const pedirSolicitudes = () => solicitudesCompatibles({ pagina: 1, porPagina: TOPE }).then(r => {
  const sinOfrecer = r?.solicitudes?.filter(s => !s.ofrecidos).length;
  return sinOfrecer == null ? null : { cantidad: sinOfrecer, hayMas: r.paginacion?.total > TOPE };
});

function textoReservas([primera, ...otras]) {
  if (otras.length) return otras.length + 1 + ' personas esperan que respondas su reserva.';
  return (primera.otro_nombre || 'Una persona') + ' espera que respondas su reserva'
    + (primera.cuarto_nombre ? ' de ' + primera.cuarto_nombre : '') + '.';
}

// lo que espera una respuesta del partner, de lo mas urgente a lo que puede esperar.
// `mios` son sus hilos como propietario, o undefined si no se pudieron consultar
export function useAvisos() {
  const { conversaciones: enVivo, setAbierto, verConversacion, volver } = useChat();
  const chats = useConsulta(pedirChats);
  const solicitudes = useConsulta(pedirSolicitudes);
  // el chat abierto se actualiza solo; lo consultado aqui distingue «no hay» de «no se pudo saber»
  const conversaciones = enVivo.length ? enVivo : chats.datos;
  const mios = conversaciones?.filter(c => c.soy_dueno);
  const reservas = mios?.filter(c => c.reserva_estado === 'Pendiente') ?? [];
  const sinLeer = conversaciones?.reduce((total, c) => total + (c.sin_leer || 0), 0);
  const buscan = solicitudes.datos;

  const abrir = id => { if (id) verConversacion(id); else volver(); setAbierto(true); };
  const avisos = [
    reservas.length && { id: 'reservas', texto: textoReservas(reservas), accion: 'Responder', hacer: () => abrir(reservas[0].conversacion_id) },
    sinLeer && { id: 'mensajes', texto: sinLeer === 1 ? 'Tienes un mensaje sin leer.' : 'Tienes ' + sinLeer + ' mensajes sin leer.',
      accion: 'Leer mensajes', hacer: () => abrir() },
    buscan?.cantidad && { id: 'solicitudes', ruta: '/IMS/encuentra', accion: 'Ver solicitudes',
      texto: buscan.cantidad === 1 && !buscan.hayMas ? 'Un estudiante busca un cuarto como el tuyo.'
        : buscan.cantidad + (buscan.hayMas ? ' o más' : '') + ' estudiantes buscan un cuarto como el tuyo.' },
    !conversaciones && !chats.cargando && { id: 'fallo-chat', fallo: true, texto: 'No pudimos revisar tus reservas y mensajes.',
      accion: 'Reintentar', hacer: chats.recargar },
    !buscan && !solicitudes.cargando && { id: 'fallo-solicitudes', fallo: true, texto: 'No pudimos revisar quién busca un cuarto como el tuyo.',
      accion: 'Reintentar', hacer: solicitudes.recargar },
  ].filter(Boolean);

  return { avisos, mios, cargando: (!conversaciones && chats.cargando) || (!avisos.length && solicitudes.cargando) };
}
