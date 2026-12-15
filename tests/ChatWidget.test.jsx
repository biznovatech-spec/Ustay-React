import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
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

const pintar = () => render(<MemoryRouter><ChatProvider><ChatWidget /></ChatProvider></MemoryRouter>);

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

  it('sin conversaciones lo dice en vez de dejar un hueco', async () => {
    chat.fetchConversaciones.mockResolvedValue({ conversaciones: [] });
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /Mensajes/ }));
    expect(await screen.findByText(/Todavía no has escrito a nadie/)).toBeInTheDocument();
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
