import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import BotonMensajes from '@/presentation/components/chat/BotonMensajes';
import ChatWidget from '@/presentation/components/chat/ChatWidget';
import { ChatProvider, useChat } from '@/presentation/contexts/ChatContext';
import * as chat from '@/infrastructure/services/chat.service';

vi.mock('@/infrastructure/services/chat.service');

let sesion = { isAuthenticated: true, usuarioId: 5 };
vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => sesion,
}));

const CONVERSACION = {
  conversacion_id: 1, cuarto_id: 7, otro_id: 2, otro_nombre: 'Lucia', otro_apellido: 'Ramos',
  otro_foto: null, portada: null, cuarto_nombre: 'Suite con balcon', n_cuarto: 202,
  soy_dueno: false, ultimo_texto: 'Hola', ultimo_autor: 5, sin_leer: 2,
  cuarto_publico: true, reserva_estado: null, reserva_id: null, disponibilidad: 1,
};
const MENSAJES = [
  { mensaje_id: 1, conversacion_id: 1, autor_id: 5, texto: 'Sigue libre?', fecha_envio: '2026-12-15T15:00:00.000Z', leido: true },
  { mensaje_id: 2, conversacion_id: 1, autor_id: 2, texto: 'Si, hasta enero', fecha_envio: '2026-12-15T15:05:00.000Z', leido: false },
];

let empujar = null;

// imita el boton de la ficha, que es quien abre el chat sobre un cuarto
function Disparador() {
  const { escribirSobreCuarto } = useChat();
  return <button type="button" onClick={() => escribirSobreCuarto(7)}>escribir</button>;
}

const pintar = () => render(<MemoryRouter><ChatProvider>{sesion.isAuthenticated && <BotonMensajes />}<ChatWidget /></ChatProvider></MemoryRouter>);

beforeEach(() => {
  sesion = { isAuthenticated: true, usuarioId: 5 };
  vi.clearAllMocks();
  chat.fetchConversaciones.mockResolvedValue({ conversaciones: [CONVERSACION] });
  chat.fetchMensajes.mockResolvedValue({ mensajes: MENSAJES });
  chat.marcarLeidos.mockResolvedValue({ leidos: 2 });
  chat.escucharChat.mockImplementation((alLlegar) => { empujar = alLlegar; return () => { empujar = null; }; });
});

describe('la ventanita de mensajes', () => {
  it('sin sesion no aparece por ningun lado', () => {
    sesion = { isAuthenticated: false, usuarioId: null };
    pintar();
    expect(screen.queryByRole('button', { name: /Mensajes/ })).not.toBeInTheDocument();
  });

  it('cuenta lo que no has leido antes de abrirla', async () => {
    pintar();
    const burbuja = await screen.findByRole('button', { name: /Mensajes/ });
    expect(burbuja).toHaveTextContent('2');
  });

  it('abre la lista y de ahi el hilo, marcandolo como leido', async () => {
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));

    await userEvent.click(await screen.findByText('Lucia Ramos'));

    expect(await screen.findByText('Sigue libre?')).toBeInTheDocument();
    expect(screen.getByText('Si, hasta enero')).toBeInTheDocument();
    await waitFor(() => expect(chat.marcarLeidos).toHaveBeenCalledWith(1));
  });

  it('distingue lo que escribo yo de lo que me escriben', async () => {
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await userEvent.click(await screen.findByText('Lucia Ramos'));

    const mio = (await screen.findByText('Sigue libre?')).closest('.chat-globo');
    const suyo = screen.getByText('Si, hasta enero').closest('.chat-globo');
    expect(mio).toHaveClass('chat-mio');
    expect(suyo).toHaveClass('chat-suyo');
  });

  it('un mensaje que llega entra sin recargar nada', async () => {
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await userEvent.click(await screen.findByText('Lucia Ramos'));
    await screen.findByText('Sigue libre?');

    empujar('mensaje', { mensaje_id: 3, conversacion_id: 1, autor_id: 2, texto: 'Te espero el sabado', fecha_envio: '2026-12-15T16:00:00.000Z', leido: false });

    expect(await screen.findByText('Te espero el sabado')).toBeInTheDocument();
  });

  it('el mismo mensaje dos veces se dibuja una sola vez', async () => {
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await userEvent.click(await screen.findByText('Lucia Ramos'));
    await screen.findByText('Sigue libre?');

    const repetido = { mensaje_id: 9, conversacion_id: 1, autor_id: 2, texto: 'Repetido', fecha_envio: '2026-12-15T16:00:00.000Z', leido: false };
    empujar('mensaje', repetido);
    empujar('mensaje', repetido);

    await screen.findByText('Repetido');
    expect(screen.getAllByText('Repetido')).toHaveLength(1);
  });

  it('no manda un mensaje en blanco', async () => {
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await userEvent.click(await screen.findByText('Lucia Ramos'));

    await userEvent.type(await screen.findByLabelText('Escribe tu mensaje'), '   ');
    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDisabled();
    expect(chat.enviarMensaje).not.toHaveBeenCalled();
  });

  it('manda lo escrito y lo ensena al momento', async () => {
    chat.enviarMensaje.mockResolvedValue({
      mensaje: { mensaje_id: 4, conversacion_id: 1, autor_id: 5, texto: 'Gracias', fecha_envio: '2026-12-15T16:10:00.000Z', leido: false },
    });
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await userEvent.click(await screen.findByText('Lucia Ramos'));

    await userEvent.type(await screen.findByLabelText('Escribe tu mensaje'), 'Gracias{Enter}');

    await waitFor(() => expect(chat.enviarMensaje).toHaveBeenCalledWith(1, 'Gracias'));
    expect(await screen.findByText('Gracias')).toBeInTheDocument();
  });

  it('si el mensaje no sale lo dice y conserva lo escrito', async () => {
    chat.enviarMensaje.mockRejectedValue(new Error('Esta conversación no es tuya'));
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await userEvent.click(await screen.findByText('Lucia Ramos'));
    await userEvent.type(await screen.findByLabelText('Escribe tu mensaje'), 'Gracias{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('Esta conversación no es tuya');
    expect(screen.getByLabelText('Escribe tu mensaje')).toHaveValue('Gracias');
  });

  it('sin conversaciones lo dice en vez de dejar un hueco', async () => {
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [] });
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    expect(await screen.findByText(/Todavía no tienes conversaciones/)).toBeInTheDocument();
  });

  it('avisa cuando se cae la conexion', async () => {
    let cambiarEstado = null;
    chat.escucharChat.mockImplementation((alLlegar, alCambiar) => { cambiarEstado = alCambiar; return () => {}; });
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));

    cambiarEstado('reconectando');
    expect(await screen.findByText(/Sin conexión/)).toBeInTheDocument();
  });
});

describe('al abrir una conversacion', () => {
  // el fallo: el panel se abria en la lista de cuartos y saltaba al hilo un segundo despues
  it('abrir desde un cuarto no pasa por la lista de conversaciones', async () => {
    let soltar;
    chat.abrirConversacion.mockReturnValue(new Promise((listo) => { soltar = () => listo({ conversacion: { conversacion_id: 1 } }); }));
    const usuario = userEvent.setup();
    render(
      <MemoryRouter>
        <ChatProvider>
          <Disparador />
          <ChatWidget />
        </ChatProvider>
      </MemoryRouter>,
    );
    await usuario.click(screen.getByRole('button', { name: 'escribir' }));

    await screen.findByRole('status', { name: /Abriendo la conversaci/ });
    expect(screen.queryByRole('button', { name: /Lucia Ramos/ })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Abriendo…' })).toBeInTheDocument();

    soltar();
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Lucia Ramos' })).toBeInTheDocument());
    expect(screen.getByText('Si, hasta enero')).toBeInTheDocument();
  });

  it('mientras se abre ya se puede leer con quien hablas y donde escribir', async () => {
    chat.abrirConversacion.mockReturnValue(new Promise(() => {}));
    const usuario = userEvent.setup();
    render(
      <MemoryRouter>
        <ChatProvider>
          <Disparador />
          <ChatWidget />
        </ChatProvider>
      </MemoryRouter>,
    );
    await usuario.click(screen.getByRole('button', { name: 'escribir' }));
    await screen.findByRole('status', { name: /Abriendo la conversaci/ });
    expect(screen.getByLabelText('Escribe tu mensaje')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Volver a la lista' })).toBeInTheDocument();
  });

  it('abrir un hilo desde la lista no dice que este vacio antes de traer los mensajes', async () => {
    let soltar;
    chat.fetchMensajes.mockReturnValue(new Promise((listo) => { soltar = () => listo({ mensajes: MENSAJES }); }));
    const usuario = userEvent.setup();
    pintar();
    await usuario.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await usuario.click(await screen.findByRole('button', { name: /Lucia Ramos/ }));

    await screen.findByRole('status', { name: /Abriendo la conversaci/ });
    expect(screen.queryByText(/Escribe el primer mensaje/)).not.toBeInTheDocument();

    soltar();
    await waitFor(() => expect(screen.getByText('Si, hasta enero')).toBeInTheDocument());
  });
});

const TARJETA = {
  mensaje_id: 3, conversacion_id: 1, autor_id: 5, texto: 'Solicitud de reserva',
  fecha_envio: '2026-12-15T16:00:00.000Z', leido: false, tipo: 'reserva', reserva_id: 8,
  reserva_estado: 'Pendiente',
};

const abrirHilo = async (usuario) => {
  await usuario.click(await screen.findByRole('button', { name: /Mensajes/ }));
  await usuario.click(await screen.findByRole('button', { name: /Lucia Ramos/ }));
  await screen.findByText('Si, hasta enero');
};

describe('reservar el cuarto desde el chat', () => {
  it('el interesado ve el boton y el dueno no', async () => {
    const usuario = userEvent.setup();
    pintar();
    await abrirHilo(usuario);
    expect(screen.getByRole('button', { name: 'Reservar cuarto' })).toBeInTheDocument();
  });

  it('el dueno del cuarto no puede reservarselo', async () => {
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...CONVERSACION, soy_dueno: true }] });
    const usuario = userEvent.setup();
    pintar();
    await abrirHilo(usuario);
    expect(screen.queryByRole('button', { name: 'Reservar cuarto' })).not.toBeInTheDocument();
  });

  it('si el cuarto ya no esta libre lo dice en vez de ofrecer la reserva', async () => {
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...CONVERSACION, cuarto_publico: false }] });
    const usuario = userEvent.setup();
    pintar();
    await abrirHilo(usuario);
    expect(screen.queryByRole('button', { name: 'Reservar cuarto' })).not.toBeInTheDocument();
    expect(screen.getByText(/ya no está disponible/i)).toBeInTheDocument();
  });

  it('pedida una vez, no se vuelve a ofrecer', async () => {
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...CONVERSACION, reserva_estado: 'Pendiente' }] });
    const usuario = userEvent.setup();
    pintar();
    await abrirHilo(usuario);
    expect(screen.queryByRole('button', { name: 'Reservar cuarto' })).not.toBeInTheDocument();
  });

  it('al pedirla, la tarjeta entra en el hilo', async () => {
    chat.pedirReserva.mockResolvedValue({ reserva: { reserva_id: 8, estado: 'Pendiente' }, mensaje: TARJETA });
    const usuario = userEvent.setup();
    pintar();
    await abrirHilo(usuario);
    await usuario.click(screen.getByRole('button', { name: 'Reservar cuarto' }));

    await waitFor(() => expect(screen.getByText('Solicitud de reserva')).toBeInTheDocument());
    expect(chat.pedirReserva).toHaveBeenCalledWith(1);
    // quien pide no decide
    expect(screen.queryByRole('button', { name: 'Aceptar' })).not.toBeInTheDocument();
  });

  it('permite retirar una solicitud propia y volver a solicitar el cuarto', async () => {
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...CONVERSACION, reserva_estado: 'Pendiente' }] });
    chat.fetchMensajes.mockResolvedValue({ mensajes: [...MENSAJES, TARJETA] });
    chat.retirarSolicitud.mockImplementation(async () => {
      chat.fetchConversaciones.mockResolvedValue({ conversaciones: [CONVERSACION] });
      return { reserva: { reserva_id: 8, estado: 'Cancelada' } };
    });
    const usuario = userEvent.setup();
    pintar();
    await abrirHilo(usuario);

    await usuario.click(screen.getByRole('button', { name: 'Retirar solicitud' }));
    expect(chat.retirarSolicitud).toHaveBeenCalledWith(8);
    expect(await screen.findByText('La solicitud o reserva fue cancelada.')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Reservar cuarto' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retirar solicitud' })).not.toBeInTheDocument();
  });

  it('el dueno acepta desde la tarjeta y el cuarto queda reservado', async () => {
    sesion = { isAuthenticated: true, usuarioId: 2 };
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...CONVERSACION, soy_dueno: true, reserva_estado: 'Pendiente' }] });
    chat.fetchMensajes.mockResolvedValue({ mensajes: [TARJETA] });
    chat.responderReserva.mockResolvedValue({ reserva: { reserva_id: 8, estado: 'Aceptada' } });
    const usuario = userEvent.setup();
    pintar();
    await usuario.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await usuario.click(await screen.findByRole('button', { name: /Lucia Ramos/ }));
    await screen.findByText('Solicitud de reserva');

    expect(screen.queryByRole('button', { name: 'Retirar solicitud' })).not.toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Aceptar' }));
    await waitFor(() => expect(chat.responderReserva).toHaveBeenCalledWith(8, true));
    await waitFor(() => expect(screen.getByText(/salió del catálogo/i)).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Aceptar' })).not.toBeInTheDocument();
  });

  it.each([5, 2])('la parte %s puede revisar el borrador de la reserva aceptada', async (usuarioId) => {
    sesion = { isAuthenticated: true, usuarioId };
    chat.fetchMensajes.mockResolvedValue({ mensajes: [...MENSAJES, { ...TARJETA, reserva_estado: 'Aceptada' }] });
    chat.abrirBorradorContrato.mockResolvedValue({
      borrador: {
        reserva_id: 8,
        datos: { estudiante: 'Diego Prueba', partner: 'Lucía Prueba', cuarto: 'Suite de prueba',
          precio: 700, moneda: 'PEN', periodo: 'Mensual', aceptada_en: '2026-12-15T16:00:00Z' },
      },
    });
    const usuario = userEvent.setup();
    pintar();
    await abrirHilo(usuario);

    await usuario.click(screen.getByRole('button', { name: 'Ver borrador de contrato' }));
    expect(chat.abrirBorradorContrato).toHaveBeenCalledWith(8);
    expect(await screen.findByText('Diego Prueba')).toBeVisible();
    expect(screen.getByText('Lucía Prueba')).toBeVisible();
    await usuario.click(screen.getByRole('button', { name: 'Ocultar borrador' }));
    expect(screen.getByText('Diego Prueba')).not.toBeVisible();
  });

  const PROPUESTA = {
    version: 1, inicio: '2027-02-01', fin: '2027-08-01',
    deposito: '500.00', condiciones: 'Incluye agua e internet.', estado: 'pendiente', comentario: null,
  };

  async function abrirCondiciones(usuario, rol, propuesta) {
    sesion = { isAuthenticated: true, usuarioId: rol === 'partner' ? 2 : 5 };
    chat.fetchMensajes.mockResolvedValue({ mensajes: [...MENSAJES, { ...TARJETA, reserva_estado: 'Aceptada' }] });
    chat.abrirBorradorContrato.mockResolvedValue({
      borrador: { reserva_id: 8, rol, propuesta, datos: { moneda: 'PEN' } },
    });
    pintar();
    await abrirHilo(usuario);
    await usuario.click(screen.getByRole('button', { name: 'Ver borrador de contrato' }));
  }

  it('envía fechas, depósito y condiciones como partner', async () => {
    const usuario = userEvent.setup();
    chat.proponerCondiciones.mockResolvedValue({ propuesta: PROPUESTA });
    await abrirCondiciones(usuario, 'partner', null);
    await usuario.type(await screen.findByLabelText('Inicio'), PROPUESTA.inicio);
    await usuario.type(screen.getByLabelText('Fin'), PROPUESTA.fin);
    const deposito = screen.getByLabelText(/Depósito/);
    await usuario.clear(deposito);
    await usuario.type(deposito, '500');
    await usuario.type(screen.getByLabelText('Condiciones del alquiler'), PROPUESTA.condiciones);
    await usuario.click(screen.getByRole('button', { name: 'Enviar propuesta' }));
    expect(chat.proponerCondiciones).toHaveBeenCalledWith(8, {
      version: 0, inicio: PROPUESTA.inicio, fin: PROPUESTA.fin,
      deposito: '500', condiciones: PROPUESTA.condiciones,
    });
    expect(await screen.findByText(/Versión 1/)).toBeVisible();
  });

  it.each([
    ['Pedir cambios', 'pedir_cambios', 'Cambiar la fecha de inicio.', 'cambios_solicitados'],
    ['Confirmar esta versión', 'confirmar', '', 'confirmada'],
  ])('permite al estudiante %s sobre la versión visible', async (boton, accion, comentario, estado) => {
    const usuario = userEvent.setup();
    chat.responderCondiciones.mockResolvedValue({ propuesta: { ...PROPUESTA, estado, comentario } });
    await abrirCondiciones(usuario, 'estudiante', PROPUESTA);
    await screen.findByText(PROPUESTA.condiciones);
    if (comentario) await usuario.type(screen.getByLabelText('¿Qué debe cambiar?'), comentario);
    await usuario.click(screen.getByRole('button', { name: boton }));
    expect(chat.responderCondiciones).toHaveBeenCalledWith(8, { version: 1, accion, comentario });
    await waitFor(() => expect(screen.queryByRole('button', { name: boton })).not.toBeInTheDocument());
  });

  it('permite consultar y descargar un acuerdo confirmado después de liberar el cuarto', async () => {
    chat.fetchMensajes.mockResolvedValue({ mensajes: [
      ...MENSAJES, { ...TARJETA, reserva_estado: 'Cancelada', contrato_confirmado: true },
    ] });
    chat.consultarAcuerdo.mockResolvedValue({ acuerdo: {
      reserva_id: 8, version: 2, estado_reserva: 'Cancelada',
      datos: { partner: 'Lucía Prueba', estudiante: 'Diego Prueba', moneda: 'PEN' },
      propuesta_en: '2026-12-23T10:00:00Z', confirmada_en: '2026-12-24T10:00:00Z',
      deposito: '100.00', inicio: '2027-02-01', fin: '2027-08-01', condiciones: 'Incluye internet.',
    } });
    chat.descargarAcuerdo.mockResolvedValue(new Blob(['Constancia'], { type: 'text/plain' }));
    const crearURL = vi.fn(() => 'blob:acuerdo-prueba');
    const revocarURL = vi.fn();
    const urlOriginal = URL;
    class URLPrueba extends urlOriginal {}
    URLPrueba.createObjectURL = crearURL;
    URLPrueba.revokeObjectURL = revocarURL;
    vi.stubGlobal('URL', URLPrueba);
    const abrirArchivo = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function abrir() {
      expect(this.download).toBe('viveaca-reserva-8-v2.txt');
    });
    try {
      const usuario = userEvent.setup();
      pintar();
      await abrirHilo(usuario);
      await usuario.click(screen.getByRole('button', { name: 'Consultar versión confirmada' }));
      expect(await screen.findByText('Lucía Prueba')).toBeVisible();
      expect(screen.getByText('Diego Prueba')).toBeVisible();
      expect(screen.getByText('Fecha de confirmación')).toBeVisible();
      expect(screen.getByText('Consulta histórica de una reserva cancelada.')).toBeVisible();
      await usuario.click(screen.getByRole('button', { name: 'Descargar constancia (.txt)' }));
      expect(chat.descargarAcuerdo).toHaveBeenCalledWith(8);
      await waitFor(() => expect(abrirArchivo).toHaveBeenCalledOnce());
      await waitFor(() => expect(revocarURL).toHaveBeenCalledWith('blob:acuerdo-prueba'), { timeout: 2000 });
    } finally {
      abrirArchivo.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it.each([
    [5, 'enviar_comprobante', 'Te toca a ti', /Paga y envía tu comprobante/, 'Pagar y enviar comprobante'],
    [2, 'enviar_comprobante', 'Le toca al estudiante', /Falta que pague y envíe/, 'Ver tarifa y pago directo'],
    [5, 'revisar_comprobante', 'Le toca al propietario', /Falta que el propietario lo revise/, 'Ver tarifa y pago directo'],
    [2, 'revisar_comprobante', 'Te toca a ti', /Comprueba que el dinero llegó/, 'Revisar el comprobante'],
  ])('a la persona %s, con el paso %s, le dice «%s»', async (usuarioId, paso, turno, texto, boton) => {
    sesion = { isAuthenticated: true, usuarioId };
    chat.fetchMensajes.mockResolvedValue({ mensajes: [...MENSAJES, { ...TARJETA, reserva_directa: true, reserva_paso: paso }] });
    pintar();
    await abrirHilo(userEvent.setup());
    expect(screen.getByText(turno)).toBeInTheDocument();
    expect(screen.getByText(texto)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: boton })).toBeInTheDocument();
  });

  it('cuando la otra persona avanza, el paso cambia sin recargar', async () => {
    const tarjeta = { ...TARJETA, reserva_directa: true, reserva_paso: 'enviar_comprobante' };
    sesion = { isAuthenticated: true, usuarioId: 2 };
    chat.fetchMensajes.mockResolvedValue({ mensajes: [...MENSAJES, tarjeta] });
    pintar();
    await abrirHilo(userEvent.setup());
    chat.fetchMensajes.mockResolvedValue({ mensajes: [...MENSAJES, { ...tarjeta, reserva_paso: 'revisar_comprobante' }] });
    empujar('reserva', { reserva_id: 8, estado: 'Pendiente' });
    expect(await screen.findByText('Te toca a ti')).toBeInTheDocument();
  });

  it('la lista dice qué falta y le habla a cada quien según su cuenta', async () => {
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [{ ...CONVERSACION, reserva_paso: 'responder_condiciones' }] });
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    expect(await screen.findByText('Te toca a ti · Revisar las condiciones')).toBeInTheDocument();
  });

  it('a un partner sin mensajes no le pide que reserve', async () => {
    sesion = { isAuthenticated: true, usuarioId: 2, user: { rol_id: 2 } };
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [] });
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    expect(await screen.findByText(/Cuando alguien te escriba por un cuarto/)).toBeInTheDocument();
  });

  it('la respuesta del dueno llega sin recargar', async () => {
    chat.fetchMensajes.mockResolvedValue({ mensajes: [TARJETA] });
    const usuario = userEvent.setup();
    pintar();
    await usuario.click(await screen.findByRole('button', { name: /Mensajes/ }));
    await usuario.click(await screen.findByRole('button', { name: /Lucia Ramos/ }));
    await screen.findByText('Solicitud de reserva');

    empujar('reserva', { reserva_id: 8, estado: 'Aceptada' });
    await waitFor(() => expect(screen.getByText(/ya no aparece en el catálogo/i)).toBeInTheDocument());
  });
});
