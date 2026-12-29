import { fetchConversaciones } from '@/infrastructure/services/chat.service';
import { solicitudesCompatibles } from '@/infrastructure/services/encuentra.service';
import { leToca } from '@/presentation/components/chat/pasos';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { cuantos, tp } from '@/i18n/panel';

const TOPE = 100;

const pedirChats = () => fetchConversaciones().then(r => r?.conversaciones ?? null);
const pedirSolicitudes = () => solicitudesCompatibles({ pagina: 1, porPagina: TOPE }).then(r => {
  const sinOfrecer = r?.solicitudes?.filter(s => !s.ofrecidos).length;
  return sinOfrecer == null ? null : { cantidad: sinOfrecer, hayMas: r.paginacion?.total > TOPE };
});

// lo que falta en cada paso de una reserva, y el boton que lleva a hacerlo
const PENDIENTE = {
  responder: ['{{nombre}} espera que respondas su reserva de {{cuarto}}.', 'Responder'],
  confirmar_cita: ['{{nombre}} propuso visitar {{cuarto}}. Confirma la cita.', 'Ver la visita'],
  registrar_efectivo: ['Ya es la visita de {{nombre}} a {{cuarto}}. Registra el efectivo que recibas.', 'Registrar el pago'],
  revisar_comprobante: ['{{nombre}} envió su comprobante de pago por {{cuarto}}.', 'Revisar'],
  proponer_condiciones: ['Envía a {{nombre}} las condiciones del alquiler de {{cuarto}}.', 'Enviar condiciones'],
  corregir_condiciones: ['{{nombre}} pidió cambios en las condiciones de {{cuarto}}.', 'Revisar'],
  registrar_mudanza: ['Cuando {{nombre}} se mude a {{cuarto}}, registra el pago y la mudanza.', 'Registrar el pago'],
  completar_pago: ['Falta registrar una parte del pago de {{nombre}} por {{cuarto}}.', 'Registrar el pago'],
  devolver: ['Tienes una devolución pendiente para {{nombre}} por {{cuarto}}.', 'Ver la devolución'],
};

function avisoReservas([primera, ...otras], abrir) {
  if (otras.length) return { texto: tp('{{n}} reservas esperan que hagas algo.', { n: otras.length + 1 }), accion: tp('Ver reservas'), hacer: () => abrir() };
  const [texto, accion] = PENDIENTE[primera.reserva_paso];
  return { texto: tp(texto, { nombre: primera.otro_nombre || tp('Una persona'), cuarto: primera.cuarto_nombre || tp('Cuarto {{n}}', { n: primera.n_cuarto }) }),
    accion: tp(accion), hacer: () => abrir(primera.conversacion_id) };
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
  const reservas = mios?.filter(c => leToca(c.reserva_paso, true)) ?? [];
  const sinLeer = conversaciones?.reduce((total, c) => total + (c.sin_leer || 0), 0);
  const buscan = solicitudes.datos;

  const abrir = id => { if (id) verConversacion(id); else volver(); setAbierto(true); };
  const avisos = [
    reservas.length && { id: 'reservas', ...avisoReservas(reservas, abrir) },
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
