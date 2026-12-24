import { fetchConversaciones } from '@/infrastructure/services/chat.service';
import { solicitudesCompatibles } from '@/infrastructure/services/encuentra.service';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { cuantos, tp } from '@/i18n/panel';

const TOPE = 100;

const pedirChats = () => fetchConversaciones().then(r => r?.conversaciones ?? null);
const pedirSolicitudes = () => solicitudesCompatibles({ pagina: 1, porPagina: TOPE }).then(r => {
  const sinOfrecer = r?.solicitudes?.filter(s => !s.ofrecidos).length;
  return sinOfrecer == null ? null : { cantidad: sinOfrecer, hayMas: r.paginacion?.total > TOPE };
});

function textoReservas([primera, ...otras]) {
  if (otras.length) return tp('{{n}} personas esperan que respondas su reserva.', { n: otras.length + 1 });
  const nombre = primera.otro_nombre || tp('Una persona');
  return primera.cuarto_nombre
    ? tp('{{nombre}} espera que respondas su reserva de {{cuarto}}.', { nombre, cuarto: primera.cuarto_nombre })
    : tp('{{nombre}} espera que respondas su reserva.', { nombre });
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
    reservas.length && { id: 'reservas', texto: textoReservas(reservas), accion: tp('Responder'), hacer: () => abrir(reservas[0].conversacion_id) },
    sinLeer && { id: 'mensajes', texto: cuantos(sinLeer, 'Tienes un mensaje sin leer.', 'Tienes {{n}} mensajes sin leer.'),
      accion: tp('Leer mensajes'), hacer: () => abrir() },
    buscan?.cantidad && { id: 'solicitudes', ruta: '/IMS/encuentra', accion: tp('Ver solicitudes'),
      texto: buscan.hayMas ? tp('{{n}} o más estudiantes buscan un cuarto como el tuyo.', { n: buscan.cantidad })
        : cuantos(buscan.cantidad, 'Un estudiante busca un cuarto como el tuyo.', '{{n}} estudiantes buscan un cuarto como el tuyo.') },
    !conversaciones && !chats.cargando && { id: 'fallo-chat', fallo: true, texto: tp('No pudimos revisar tus reservas y mensajes.'),
      accion: tp('Reintentar'), hacer: chats.recargar },
    !buscan && !solicitudes.cargando && { id: 'fallo-solicitudes', fallo: true, texto: tp('No pudimos revisar quién busca un cuarto como el tuyo.'),
      accion: tp('Reintentar'), hacer: solicitudes.recargar },
  ].filter(Boolean);

  return { avisos, mios, cargando: (!conversaciones && chats.cargando) || (!avisos.length && solicitudes.cargando) };
}
