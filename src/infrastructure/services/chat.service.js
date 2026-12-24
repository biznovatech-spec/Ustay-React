import { api, obtenerToken } from '@/infrastructure/http';
import { API_URL } from '@/infrastructure/config/api.config';

// la oferta, si la hay, solo dice de donde viene el contacto
export const abrirConversacion = (cuartoId, ofertaId) =>
  api.post('/chat/conversaciones', { cuarto_id: cuartoId, oferta_id: ofertaId }, { auth: true });

export const fetchConversaciones = () => api.get('/chat/conversaciones', { auth: true });

export const fetchMensajes = (id) => api.get('/chat/conversaciones/' + id + '/mensajes', { auth: true });

export const enviarMensaje = (id, texto) =>
  api.post('/chat/conversaciones/' + id + '/mensajes', { texto }, { auth: true });

export const marcarLeidos = (id) => api.post('/chat/conversaciones/' + id + '/leidos', {}, { auth: true });

export const fetchSinLeer = () => api.get('/chat/sin-leer', { auth: true });

export const pedirReserva = (conversacionId, pagoDirecto) =>
  api.post('/chat/conversaciones/' + conversacionId + '/reserva',
    pagoDirecto ? { pago_directo: pagoDirecto } : {}, { auth: true });

export const responderReserva = (reservaId, acepta, efectivo, comprobanteId) =>
  api.post('/chat/reservas/' + reservaId + '/respuesta', {
    acepta, ...(comprobanteId !== undefined ? { comprobante_id: comprobanteId } : {}),
    ...(efectivo !== undefined ? { efectivo } : {}) }, { auth: true });

export const retirarSolicitud = (reservaId) =>
  api.post('/chat/reservas/' + reservaId + '/retirar', {}, { auth: true });

export const liberarReserva = (reservaId) =>
  api.post('/chat/reservas/' + reservaId + '/liberar', {}, { auth: true });

// el canal abierto; va por fetch y no por EventSource para mandar el token en la cabecera
// y no en la direccion, donde quedaria escrito en los registros del servidor
export const escucharChat = (alLlegar, alCambiarEstado) => {
  const control = new AbortController();
  let vivo = true;
  let espera = 1000;

  const leer = async () => {
    const token = obtenerToken();
    if (!token) return;

    try {
      const respuesta = await fetch(API_URL + '/chat/eventos', {
        headers: { Authorization: 'Bearer ' + token, Accept: 'text/event-stream' },
        signal: control.signal,
      });
      if (!respuesta.ok || !respuesta.body) throw new Error('canal rechazado');

      alCambiarEstado?.('conectado');
      espera = 1000;

      const lector = respuesta.body.pipeThrough(new TextDecoderStream()).getReader();
      let resto = '';

      for (;;) {
        const { value, done } = await lector.read();
        if (done) break;

        resto += value;
        const bloques = resto.split('\n\n');
        resto = bloques.pop();

        for (const bloque of bloques) {
          const tipo = bloque.match(/^event: (.+)$/m)?.[1];
          const datos = bloque.match(/^data: (.+)$/m)?.[1];
          if (!tipo || !datos) continue;
          try {
            alLlegar(tipo, JSON.parse(datos));
          } catch {
            // un aviso ilegible no corta el canal
          }
        }
      }
    } catch (fallo) {
      if (fallo.name === 'AbortError') return;
    }

    // si se cae, se vuelve a intentar esperando cada vez un poco mas
    if (!vivo) return;
    alCambiarEstado?.('reconectando');
    setTimeout(leer, espera);
    espera = Math.min(espera * 2, 30000);
  };

  leer();
  return () => { vivo = false; control.abort(); };
};

export const abrirBorradorContrato = (reservaId) =>
  api.post('/chat/reservas/' + reservaId + '/contrato', {}, { auth: true });

export const proponerCondiciones = (reservaId, propuesta) =>
  api.post('/chat/reservas/' + reservaId + '/contrato/propuestas', propuesta, { auth: true });

export const responderCondiciones = (reservaId, respuesta) =>
  api.post('/chat/reservas/' + reservaId + '/contrato/respuesta', respuesta, { auth: true });

const rutaAcuerdo = (reservaId) => '/chat/reservas/' + reservaId + '/contrato/confirmado';

export const consultarAcuerdo = (reservaId) =>
  api.get(rutaAcuerdo(reservaId), { auth: true });

export const descargarAcuerdo = (reservaId) =>
  api.get(rutaAcuerdo(reservaId) + '/descarga', { auth: true, como: 'blob' });
