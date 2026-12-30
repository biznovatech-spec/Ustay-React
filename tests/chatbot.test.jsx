import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Asistente from '@/presentation/components/asistente/Asistente';
import ChatWidget from '@/presentation/components/chat/ChatWidget';
import BotonMensajes from '@/presentation/components/chat/BotonMensajes';
import { ChatProvider } from '@/presentation/contexts/ChatContext';
import { ApiError } from '@/infrastructure/http';
import { fetchChatbot, preguntarChatbot } from '@/infrastructure/services/chatbot.service';
import * as chat from '@/infrastructure/services/chat.service';
import { cambiarIdioma } from '@/i18n';

vi.mock('@/infrastructure/services/chatbot.service');
vi.mock('@/infrastructure/services/chat.service');

let sesion;
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

const VISITANTE = { user: null, usuarioId: null, isAuthenticated: false };
const cuenta = (rol_id, usuarioId = 5) => ({ user: { usuario_id: usuarioId, rol_id }, usuarioId, isAuthenticated: true });
const respuesta = (cambios = {}) => ({
  tipo: 'answer', intencion: 'rooms_contact', mensaje: 'Abre un cuarto y pulsa Contactar.',
  acciones: [], degradado: false, ...cambios,
});
const navegar = (etiqueta, ruta) => ({ etiqueta, tipo: 'navegar', ruta });
const asesor = { etiqueta: 'Hablar con un asesor', tipo: 'whatsapp', enlace: 'https://wa.me/51953337473?text=Hola' };
const opcion = (etiqueta, mensaje) => ({ etiqueta, tipo: 'mensaje', mensaje });
const fallo = (estado, codigo, mensaje = 'del servidor') => new ApiError(mensaje, estado, codigo && { codigo });

const Ruta = () => <span data-testid="ruta">{useLocation().pathname}</span>;
const arbol = (props) => <MemoryRouter><ChatProvider><ChatWidget ocultarBoton={props?.enPanel} /><Asistente {...props} /><Ruta /></ChatProvider></MemoryRouter>;
const pintar = (props) => render(arbol(props));

// el boton sale cuando el servidor confirma que hay un asistente conectado
const boton = (name = 'Asistente') => screen.findByRole('button', { name });
const panel = () => screen.getByRole('dialog', { name: 'Asistente de Viveaca' });
const campo = () => screen.getByRole('textbox', { name: 'Escribe tu pregunta' });
const abrir = async (props) => {
  const vista = pintar(props);
  await userEvent.click(await boton());
  return vista;
};
const preguntar = (texto) => userEvent.type(campo(), `${texto}{Enter}`);

beforeEach(() => {
  sesion = VISITANTE;
  vi.clearAllMocks();
  fetchChatbot.mockResolvedValue({ disponible: true });
  preguntarChatbot.mockResolvedValue(respuesta());
  chat.fetchConversaciones.mockResolvedValue({ conversaciones: [] });
  chat.escucharChat.mockImplementation(() => () => {});
});
afterEach(() => cambiarIdioma('es'));

describe('abrir y cerrar', () => {
  it('al abrirlo ofrece preguntas y lleva el foco al campo', async () => {
    await abrir();

    expect(within(panel()).getByText('Escribe tu duda o empieza con una de estas preguntas.')).toBeInTheDocument();
    expect(within(panel()).getAllByRole('listitem')).toHaveLength(3);
    expect(campo()).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Asistente' })).not.toBeInTheDocument();
  });

  it('en una pantalla táctil el foco va al panel y no abre el teclado', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((consulta) => ({ matches: consulta.includes('coarse') }));
    await abrir();
    expect(panel()).toHaveFocus();
  });

  it('Escape lo cierra, devuelve el foco al botón y conserva la conversación', async () => {
    await abrir();
    await preguntar('¿Cómo contacto?');
    await screen.findByText('Abre un cuarto y pulsa Contactar.');

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await boton()).toHaveFocus();

    await userEvent.click(await boton());
    expect(screen.getByText('Abre un cuarto y pulsa Contactar.')).toBeInTheDocument();
    expect(fetchChatbot).toHaveBeenCalledTimes(1);
  });

  it('administración e inspección no lo ven', () => {
    for (const rol of [3, 4]) {
      sesion = cuenta(rol);
      const { unmount } = pintar();
      expect(screen.queryByRole('button', { name: 'Asistente' })).not.toBeInTheDocument();
      unmount();
    }
    expect(fetchChatbot).not.toHaveBeenCalled();
  });
});

describe('preguntar', () => {
  it('muestra el envío, la espera y la respuesta sin recargar', async () => {
    let contestar;
    preguntarChatbot.mockReturnValue(new Promise((listo) => { contestar = listo; }));
    await abrir();
    await preguntar('  ¿Cómo contacto?  ');

    expect(preguntarChatbot).toHaveBeenCalledWith({ mensaje: '¿Cómo contacto?' });
    expect(screen.getByText('¿Cómo contacto?')).toBeInTheDocument();
    expect(screen.getByText('Enviando…')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Buscando la respuesta…');
    expect(campo()).toHaveValue('');

    // mientras espera se puede escribir, pero no mandar otra
    await preguntar('Otra');
    expect(preguntarChatbot).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Enviar pregunta' })).toBeDisabled();
    expect(campo()).toHaveValue('Otra');

    contestar(respuesta());
    expect(await screen.findByText('Abre un cuarto y pulsa Contactar.')).toBeInTheDocument();
    expect(screen.getByText('Enviado')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.queryByText('No pude resolver tu duda. Puedes seguir aquí:')).not.toBeInTheDocument();
  });

  it('cada pregunta se manda sola y las anteriores siguen a la vista', async () => {
    await abrir();
    await preguntar('Una');
    await screen.findByText('Enviado');
    await preguntar('Dos');

    expect(preguntarChatbot).toHaveBeenLastCalledWith({ mensaje: 'Dos' });
    await waitFor(() => expect(screen.getAllByText('Enviado')).toHaveLength(2));
    expect(screen.getByText('Una')).toBeInTheDocument();
  });

  it('una pregunta sugerida se manda al pulsarla y el foco no se pierde', async () => {
    await abrir();
    await userEvent.click(screen.getByRole('button', { name: '¿Cómo contacto al dueño de un cuarto?' }));

    expect(preguntarChatbot).toHaveBeenCalledWith(expect.objectContaining({ mensaje: '¿Cómo contacto al dueño de un cuarto?' }));
    await screen.findByText('Enviado');
    expect(campo()).toHaveFocus();
  });

  it('no manda un texto vacío, avisa al acercarse al tope y Mayús+Enter salta de línea', async () => {
    await abrir();
    expect(screen.getByRole('button', { name: 'Enviar pregunta' })).toBeDisabled();
    await userEvent.type(campo(), '   {Enter}');
    expect(preguntarChatbot).not.toHaveBeenCalled();

    await userEvent.clear(campo());
    await userEvent.type(campo(), 'a{Shift>}{Enter}{/Shift}b');
    expect(campo()).toHaveValue('a\nb');
    expect(preguntarChatbot).not.toHaveBeenCalled();

    expect(campo()).toHaveAttribute('maxlength', '500');
    await userEvent.clear(campo());
    await userEvent.click(campo());
    await userEvent.paste('a'.repeat(450));
    expect(screen.getByText('450 de 500 caracteres.')).toBeInTheDocument();
    expect(campo()).toHaveAccessibleDescription(/No escribas contraseñas, códigos ni documentos/);
  });

  it('la respuesta se muestra como texto y nunca como código', async () => {
    preguntarChatbot.mockResolvedValue(respuesta({ mensaje: '<img src=x onerror=alert(1)> <a href="https://otro.example">entra</a>' }));
    await abrir();
    await preguntar('Hola');

    expect(await screen.findByText(/<img src=x onerror=alert\(1\)>/)).toBeInTheDocument();
    expect(panel().querySelector('img, a')).toBeNull();
  });

  it('no deja la conversación en el navegador ni en la consola', async () => {
    const consola = ['log', 'info', 'warn', 'error', 'debug'].map((nivel) => vi.spyOn(console, nivel).mockImplementation(() => {}));
    const guardar = vi.spyOn(Storage.prototype, 'setItem');
    await abrir();
    await preguntar('algo privado');
    await screen.findByText('Enviado');
    preguntarChatbot.mockRejectedValue(fallo(502, 'chatbot_error'));
    await preguntar('otra cosa privada');
    await screen.findByRole('alert');

    expect(guardar).not.toHaveBeenCalled();
    consola.forEach((espia) => expect(espia).not.toHaveBeenCalled());
  });
});

describe('cuando algo falla', () => {
  it.each([
    ['el asistente falla', fallo(502, 'chatbot_error'), 'El asistente no pudo responder. Inténtalo de nuevo.'],
    ['la respuesta no vale', fallo(502, 'chatbot_respuesta_invalida'), 'El asistente no pudo responder. Inténtalo de nuevo.'],
    ['tarda demasiado', fallo(504, 'chatbot_sin_tiempo'), 'El asistente tardó demasiado en responder. Inténtalo de nuevo.'],
    ['hay demasiados mensajes', fallo(429, null, 'Demasiados intentos, espera unos minutos.'), 'Demasiados intentos, espera unos minutos.'],
    ['no hay conexión', fallo(0, null, 'No pudimos conectar con el servidor. Revisa tu conexión.'), 'No pudimos conectar con el servidor. Revisa tu conexión.'],
  ])('%s: lo dice como aviso y no como respuesta', async (_caso, error, texto) => {
    preguntarChatbot.mockRejectedValue(error);
    await abrir();
    await preguntar('Hola');

    const aviso = await screen.findByRole('alert');
    expect(aviso).toHaveTextContent(texto);
    expect(screen.getByText('Sin respuesta')).toBeInTheDocument();
    expect(within(screen.getByRole('log')).queryByText(texto)).not.toBeInTheDocument();
  });

  it('reintentar vuelve a mandar la misma pregunta sin repetirla en pantalla', async () => {
    preguntarChatbot.mockRejectedValueOnce(fallo(502, 'chatbot_error'));
    await abrir();
    await preguntar('Hola');
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Abre un cuarto y pulsa Contactar.')).toBeInTheDocument();
    expect(preguntarChatbot).toHaveBeenCalledTimes(2);
    expect(preguntarChatbot).toHaveBeenLastCalledWith(expect.objectContaining({ mensaje: 'Hola' }));
    expect(screen.getAllByText('Hola')).toHaveLength(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(campo()).toHaveFocus();
  });

  it.each([
    ['no está conectado', () => fetchChatbot.mockResolvedValue({ disponible: false })],
    ['el servidor todavía no lo tiene', () => fetchChatbot.mockRejectedValue(fallo(404, null, 'Ruta no encontrada'))],
    ['no se puede comprobar', () => fetchChatbot.mockRejectedValue(fallo(0))],
  ])('si %s, no se ofrece', async (_caso, preparar) => {
    preparar();
    pintar();
    await waitFor(() => expect(fetchChatbot).toHaveBeenCalledTimes(1));
    await Promise.resolve();
    expect(screen.queryByRole('button', { name: 'Asistente' })).not.toBeInTheDocument();
  });

  it('si se apaga mientras se usa, pasa al mismo aviso', async () => {
    preguntarChatbot.mockRejectedValue(fallo(503, 'chatbot_no_configurado'));
    await abrir();
    await preguntar('Hola');

    expect(await screen.findByRole('alert')).toHaveTextContent('El asistente no está disponible por ahora.');
    expect(screen.getByRole('link', { name: 'Centro de ayuda' })).toHaveAttribute('href', '/help');
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(panel()).toHaveFocus();

    // al cerrarlo ya no queda un botón que solo sabe disculparse
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Asistente' })).not.toBeInTheDocument();
  });

});

describe('las acciones que llegan con la respuesta', () => {
  it('lo que no resuelve queda dicho y lleva a la ayuda', async () => {
    preguntarChatbot.mockResolvedValue(respuesta({
      tipo: 'handoff', mensaje: 'No lo sé.', degradado: true, acciones: [navegar('Centro de ayuda', '/help')],
    }));
    await abrir();
    await preguntar('Hola');

    expect(await screen.findByText('No pude resolver tu duda. Puedes seguir aquí:')).toBeInTheDocument();
    expect(screen.getAllByRole('link').map((enlace) => enlace.getAttribute('href'))).toEqual(['/help']);
  });

  it('una respuesta resuelta no dice que no pudo, y muestra sus enlaces', async () => {
    preguntarChatbot.mockResolvedValue(respuesta({ acciones: [navegar('Información para Partners', '/ascendPartner')] }));
    await abrir();
    await preguntar('Quiero publicar mis cuartos');

    await screen.findByText('Enviado');
    expect(screen.queryByText('No pude resolver tu duda. Puedes seguir aquí:')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Información para Partners' })).toHaveAttribute('href', '/ascendPartner');
  });

  it('la página se abre sin recargar y el panel sigue abierto', async () => {
    preguntarChatbot.mockResolvedValue(respuesta({ acciones: [navegar('Explorar cuartos', '/room')] }));
    await abrir();
    await preguntar('Hola');
    await userEvent.click(await screen.findByRole('link', { name: 'Explorar cuartos' }));

    expect(screen.getByTestId('ruta')).toHaveTextContent('/room');
    expect(panel()).toBeInTheDocument();
  });

  it('el asesor sale como enlace a WhatsApp, en otra pestaña y sin la conversación', async () => {
    preguntarChatbot.mockResolvedValue(respuesta({ tipo: 'handoff', acciones: [asesor] }));
    await abrir();
    await preguntar('algo privado');

    const enlace = await screen.findByRole('link', { name: 'Hablar con un asesor' });
    expect(enlace).toHaveAttribute('href', asesor.enlace);
    expect(enlace).toHaveAttribute('target', '_blank');
    expect(enlace).toHaveAttribute('rel', expect.stringContaining('noreferrer'));
    expect(enlace.getAttribute('href')).not.toContain('algo privado');
  });

  it('una opción del menú se manda como la siguiente pregunta', async () => {
    preguntarChatbot.mockResolvedValueOnce(respuesta({
      tipo: 'menu', mensaje: '¿En qué podemos ayudarte?', acciones: [opcion('Partners', 'Quiero publicar mis cuartos')],
    }));
    await abrir();
    await preguntar('hola');
    await userEvent.click(await screen.findByRole('button', { name: 'Partners' }));

    expect(preguntarChatbot).toHaveBeenLastCalledWith({ mensaje: 'Quiero publicar mis cuartos' });
    await waitFor(() => expect(screen.getAllByText('Enviado')).toHaveLength(2));
  });

  it('una respuesta sin acciones no pinta ningún botón de más', async () => {
    await abrir();
    await preguntar('Hola');

    await screen.findByText('Enviado');
    expect(within(screen.getByRole('log')).queryAllByRole('link')).toHaveLength(0);
  });

  it('en el móvil el panel se cierra al ir a la página', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((consulta) => ({ matches: consulta.includes('max-width') }));
    preguntarChatbot.mockResolvedValue(respuesta({ acciones: [navegar('Centro de ayuda', '/help')] }));
    await abrir();
    await preguntar('Hola');
    await userEvent.click(await screen.findByRole('link', { name: 'Centro de ayuda' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('nunca se ven a la vez los mensajes y el asistente', async () => {
    sesion = cuenta(1);
    render(<MemoryRouter><ChatProvider><BotonMensajes /><ChatWidget /><Asistente /></ChatProvider></MemoryRouter>);
    await userEvent.click(screen.getByRole('button', { name: 'Mensajes' }));
    expect(await screen.findByRole('button', { name: 'Cerrar mensajes' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Asistente' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Mensajes' }));
    await userEvent.click(await boton());
    expect(panel()).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cerrar mensajes' })).not.toBeInTheDocument();
  });
});

it('al cambiar de cuenta no queda nada de la conversación anterior', async () => {
  sesion = cuenta(1, 5);
  const { rerender } = await abrir();
  await preguntar('algo de la cuenta 5');
  await screen.findByText('Enviado');

  sesion = VISITANTE;
  rerender(arbol());
  await userEvent.click(await boton());
  expect(screen.queryByText('algo de la cuenta 5')).not.toBeInTheDocument();
  await preguntar('Hola');
  expect(preguntarChatbot).toHaveBeenLastCalledWith({ mensaje: 'Hola' });
});

it.each([
  ['en', 'Assistant', 'Type your question', 'I couldn’t resolve your question. You can continue here:'],
  ['pt', 'Assistente', 'Escreva sua pergunta', 'Não consegui resolver sua dúvida. Você pode continuar aqui:'],
])('en %s pregunta y responde en ese idioma', async (idioma, nombre, etiqueta, noResuelta) => {
  cambiarIdioma(idioma);
  preguntarChatbot.mockResolvedValue(respuesta({ degradado: true }));
  pintar();
  await userEvent.click(await boton(nombre));
  await userEvent.type(screen.getByRole('textbox', { name: etiqueta }), 'Hola{Enter}');

  expect(await screen.findByText(noResuelta)).toBeInTheDocument();
});
