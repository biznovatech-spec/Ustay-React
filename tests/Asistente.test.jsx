import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Asistente from '@/presentation/components/asistente/Asistente';
import ChatWidget from '@/presentation/components/chat/ChatWidget';
import { ChatProvider } from '@/presentation/contexts/ChatContext';
import { ApiError } from '@/infrastructure/http';
import { fetchAsistente, preguntarAsistente } from '@/infrastructure/services/asistente.service';
import * as chat from '@/infrastructure/services/chat.service';
import { cambiarIdioma } from '@/i18n';

vi.mock('@/infrastructure/services/asistente.service');
vi.mock('@/infrastructure/services/chat.service');

let sesion;
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

const VISITANTE = { user: null, usuarioId: null, isAuthenticated: false };
const cuenta = (rol_id, usuarioId = 5) => ({ user: { usuario_id: usuarioId, rol_id }, usuarioId, isAuthenticated: true });
const HILO = '0b9f7f0e-6a51-4c1e-9d3b-2f6d2a0c7e11';
const respuesta = (cambios = {}) => ({ respuesta: 'Abre un cuarto y pulsa Contactar.', resuelta: true, conversacion: HILO, ...cambios });
const fallo = (estado, codigo, mensaje = 'del servidor') => new ApiError(mensaje, estado, codigo && { codigo });

const Ruta = () => <span data-testid="ruta">{useLocation().pathname}</span>;
const arbol = (props) => <MemoryRouter><ChatProvider><ChatWidget ocultarBoton={props?.enPanel} /><Asistente {...props} /><Ruta /></ChatProvider></MemoryRouter>;
const pintar = (props) => render(arbol(props));

const boton = () => screen.getByRole('button', { name: 'Asistente' });
const panel = () => screen.getByRole('dialog', { name: 'Asistente de Viveaca' });
const campo = () => screen.getByRole('textbox', { name: 'Escribe tu pregunta' });
const abrir = async (props) => {
  const vista = pintar(props);
  await userEvent.click(boton());
  await waitFor(() => expect(fetchAsistente).toHaveBeenCalled());
  return vista;
};
const preguntar = (texto) => userEvent.type(campo(), `${texto}{Enter}`);

beforeEach(() => {
  sesion = VISITANTE;
  vi.clearAllMocks();
  fetchAsistente.mockResolvedValue({ disponible: true });
  preguntarAsistente.mockResolvedValue(respuesta());
  chat.fetchConversaciones.mockResolvedValue({ conversaciones: [] });
  chat.escucharChat.mockImplementation(() => () => {});
});
afterEach(() => cambiarIdioma('es'));

describe('abrir y cerrar', () => {
  it('no consulta nada hasta que se abre, y entonces ofrece preguntas y lleva el foco al campo', async () => {
    pintar();
    expect(fetchAsistente).not.toHaveBeenCalled();
    await userEvent.click(boton());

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
    expect(boton()).toHaveFocus();

    await userEvent.click(boton());
    expect(screen.getByText('Abre un cuarto y pulsa Contactar.')).toBeInTheDocument();
    expect(fetchAsistente).toHaveBeenCalledTimes(1);
  });

  it('administración e inspección no lo ven', () => {
    for (const rol of [3, 4]) {
      sesion = cuenta(rol);
      const { unmount } = pintar();
      expect(screen.queryByRole('button', { name: 'Asistente' })).not.toBeInTheDocument();
      unmount();
    }
  });
});

describe('preguntar', () => {
  it('muestra el envío, la espera y la respuesta sin recargar', async () => {
    let contestar;
    preguntarAsistente.mockReturnValue(new Promise((listo) => { contestar = listo; }));
    await abrir();
    await preguntar('  ¿Cómo contacto?  ');

    expect(preguntarAsistente).toHaveBeenCalledWith({ mensaje: '¿Cómo contacto?', idioma: 'es', conversacion: undefined });
    expect(screen.getByText('¿Cómo contacto?')).toBeInTheDocument();
    expect(screen.getByText('Enviando…')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Buscando la respuesta…');
    expect(campo()).toHaveValue('');

    // mientras espera se puede escribir, pero no mandar otra
    await preguntar('Otra');
    expect(preguntarAsistente).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Enviar pregunta' })).toBeDisabled();
    expect(campo()).toHaveValue('Otra');

    contestar(respuesta());
    expect(await screen.findByText('Abre un cuarto y pulsa Contactar.')).toBeInTheDocument();
    expect(screen.getByText('Enviado')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.queryByText('No pude resolver tu duda. Puedes seguir aquí:')).not.toBeInTheDocument();
  });

  it('la segunda pregunta sigue la misma conversación', async () => {
    await abrir();
    await preguntar('Una');
    await screen.findByText('Enviado');
    await preguntar('Dos');

    expect(preguntarAsistente).toHaveBeenLastCalledWith({ mensaje: 'Dos', idioma: 'es', conversacion: HILO });
    await waitFor(() => expect(screen.getAllByText('Enviado')).toHaveLength(2));
  });

  it('una pregunta sugerida se manda al pulsarla y el foco no se pierde', async () => {
    await abrir();
    await userEvent.click(screen.getByRole('button', { name: '¿Cómo contacto al dueño de un cuarto?' }));

    expect(preguntarAsistente).toHaveBeenCalledWith(expect.objectContaining({ mensaje: '¿Cómo contacto al dueño de un cuarto?' }));
    await screen.findByText('Enviado');
    expect(campo()).toHaveFocus();
  });

  it('no manda un texto vacío, avisa al acercarse al tope y Mayús+Enter salta de línea', async () => {
    await abrir();
    expect(screen.getByRole('button', { name: 'Enviar pregunta' })).toBeDisabled();
    await userEvent.type(campo(), '   {Enter}');
    expect(preguntarAsistente).not.toHaveBeenCalled();

    await userEvent.clear(campo());
    await userEvent.type(campo(), 'a{Shift>}{Enter}{/Shift}b');
    expect(campo()).toHaveValue('a\nb');
    expect(preguntarAsistente).not.toHaveBeenCalled();

    expect(campo()).toHaveAttribute('maxlength', '500');
    await userEvent.clear(campo());
    await userEvent.click(campo());
    await userEvent.paste('a'.repeat(450));
    expect(screen.getByText('450 de 500 caracteres.')).toBeInTheDocument();
    expect(campo()).toHaveAccessibleDescription(/No escribas contraseñas, códigos ni documentos/);
  });

  it('la respuesta se muestra como texto y nunca como código', async () => {
    preguntarAsistente.mockResolvedValue(respuesta({ respuesta: '<img src=x onerror=alert(1)> <a href="https://otro.example">entra</a>' }));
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
    preguntarAsistente.mockRejectedValue(fallo(502, 'asistente_error'));
    await preguntar('otra cosa privada');
    await screen.findByRole('alert');

    expect(guardar).not.toHaveBeenCalled();
    consola.forEach((espia) => expect(espia).not.toHaveBeenCalled());
  });
});

describe('cuando algo falla', () => {
  it.each([
    ['el asistente falla', fallo(502, 'asistente_error'), 'El asistente no pudo responder. Inténtalo de nuevo.'],
    ['la respuesta no vale', fallo(502, 'asistente_respuesta_invalida'), 'El asistente no pudo responder. Inténtalo de nuevo.'],
    ['tarda demasiado', fallo(504, 'asistente_sin_tiempo'), 'El asistente tardó demasiado en responder. Inténtalo de nuevo.'],
    ['hay demasiados mensajes', fallo(429, null, 'Demasiados intentos, espera unos minutos.'), 'Demasiados intentos, espera unos minutos.'],
    ['no hay conexión', fallo(0, null, 'No pudimos conectar con el servidor. Revisa tu conexión.'), 'No pudimos conectar con el servidor. Revisa tu conexión.'],
  ])('%s: lo dice como aviso y no como respuesta', async (_caso, error, texto) => {
    preguntarAsistente.mockRejectedValue(error);
    await abrir();
    await preguntar('Hola');

    const aviso = await screen.findByRole('alert');
    expect(aviso).toHaveTextContent(texto);
    expect(screen.getByText('Sin respuesta')).toBeInTheDocument();
    expect(within(screen.getByRole('log')).queryByText(texto)).not.toBeInTheDocument();
  });

  it('reintentar vuelve a mandar la misma pregunta sin repetirla en pantalla', async () => {
    preguntarAsistente.mockRejectedValueOnce(fallo(502, 'asistente_error'));
    await abrir();
    await preguntar('Hola');
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByText('Abre un cuarto y pulsa Contactar.')).toBeInTheDocument();
    expect(preguntarAsistente).toHaveBeenCalledTimes(2);
    expect(preguntarAsistente).toHaveBeenLastCalledWith(expect.objectContaining({ mensaje: 'Hola' }));
    expect(screen.getAllByText('Hola')).toHaveLength(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(campo()).toHaveFocus();
  });

  it('si no está configurado lo dice al abrir y ofrece la ayuda', async () => {
    fetchAsistente.mockResolvedValue({ disponible: false });
    pintar();
    await userEvent.click(boton());

    expect(await screen.findByRole('alert')).toHaveTextContent('El asistente no está disponible por ahora.');
    expect(screen.getByRole('link', { name: 'Centro de ayuda' })).toHaveAttribute('href', '/help');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
    expect(panel()).toHaveFocus();

    // al volver a abrir se comprueba otra vez
    fetchAsistente.mockResolvedValue({ disponible: true });
    await userEvent.keyboard('{Escape}');
    await userEvent.click(boton());
    expect(await screen.findByRole('textbox')).toBeInTheDocument();
  });

  it('si se apaga mientras se usa, pasa al mismo aviso', async () => {
    preguntarAsistente.mockRejectedValue(fallo(503, 'asistente_no_configurado'));
    await abrir();
    await preguntar('Hola');

    expect(await screen.findByRole('alert')).toHaveTextContent('El asistente no está disponible por ahora.');
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('contra un servidor que todavía no lo tiene, también dice que no está disponible', async () => {
    fetchAsistente.mockRejectedValue(fallo(404, null, 'Ruta no encontrada'));
    pintar();
    await userEvent.click(boton());
    expect(await screen.findByRole('alert')).toHaveTextContent('El asistente no está disponible por ahora.');
  });

  it('si no se puede comprobar, deja preguntar', async () => {
    fetchAsistente.mockRejectedValue(fallo(0));
    await abrir();
    await preguntar('Hola');
    expect(await screen.findByText('Abre un cuarto y pulsa Contactar.')).toBeInTheDocument();
  });
});

describe('a dónde manda', () => {
  it('lo que no resuelve queda dicho y lleva a la ayuda', async () => {
    preguntarAsistente.mockResolvedValue(respuesta({ respuesta: 'No lo sé.', resuelta: false }));
    await abrir();
    await preguntar('Hola');

    expect(await screen.findByText('No pude resolver tu duda. Puedes seguir aquí:')).toBeInTheDocument();
    expect(screen.getAllByRole('link').map((enlace) => enlace.getAttribute('href'))).toEqual(['/help']);
  });

  it('al partner le ofrece su soporte y preguntas de su panel', async () => {
    sesion = cuenta(2);
    preguntarAsistente.mockResolvedValue(respuesta({ resuelta: false, pagina: 'panel' }));
    await abrir({ enPanel: true });
    expect(screen.getByRole('button', { name: '¿Cómo publico un cuarto?' })).toBeInTheDocument();
    await preguntar('Hola');

    await screen.findByText('Enviado');
    expect(screen.getAllByRole('link').map((enlace) => enlace.getAttribute('href'))).toEqual(['/IMS', '/IMS/support', '/help']);
  });

  it('la página sugerida se abre sin recargar; una desconocida no se pinta', async () => {
    preguntarAsistente.mockResolvedValueOnce(respuesta({ pagina: 'cuartos' })).mockResolvedValueOnce(respuesta({ pagina: 'inventada' }));
    await abrir();
    await preguntar('Hola');
    await userEvent.click(await screen.findByRole('link', { name: 'Explorar cuartos' }));

    expect(screen.getByTestId('ruta')).toHaveTextContent('/room');
    expect(panel()).toBeInTheDocument();

    await preguntar('Otra');
    await waitFor(() => expect(screen.getAllByText('Enviado')).toHaveLength(2));
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('en el móvil el panel se cierra al ir a la página', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((consulta) => ({ matches: consulta.includes('max-width') }));
    preguntarAsistente.mockResolvedValue(respuesta({ pagina: 'ayuda' }));
    await abrir();
    await preguntar('Hola');
    await userEvent.click(await screen.findByRole('link', { name: 'Centro de ayuda' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('para las reservas abre los mensajes, y nunca se ven los dos paneles a la vez', async () => {
    sesion = cuenta(1);
    preguntarAsistente.mockResolvedValue(respuesta({ resuelta: false, pagina: 'mensajes' }));
    await abrir();
    await preguntar('¿Aceptaron mi reserva?');
    const log = await screen.findByRole('log');
    await userEvent.click(await within(log).findByRole('button', { name: 'Mensajes' }));

    expect(await screen.findByRole('button', { name: 'Cerrar mensajes' })).toHaveFocus();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Asistente' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar mensajes' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await userEvent.click(boton());
    expect(screen.getByText('¿Aceptaron mi reserva?')).toBeInTheDocument();
  });
});

it('al cambiar de cuenta no queda nada de la conversación anterior', async () => {
  sesion = cuenta(1, 5);
  const { rerender } = await abrir();
  await preguntar('algo de la cuenta 5');
  await screen.findByText('Enviado');

  sesion = VISITANTE;
  rerender(arbol());
  await userEvent.click(boton());
  expect(screen.queryByText('algo de la cuenta 5')).not.toBeInTheDocument();
  await preguntar('Hola');
  expect(preguntarAsistente).toHaveBeenLastCalledWith(expect.objectContaining({ conversacion: undefined }));
});

it.each([
  ['en', 'Assistant', 'Type your question', 'I couldn’t resolve your question. You can continue here:'],
  ['pt', 'Assistente', 'Escreva sua pergunta', 'Não consegui resolver sua dúvida. Você pode continuar aqui:'],
])('en %s pregunta y responde en ese idioma', async (idioma, nombre, etiqueta, noResuelta) => {
  cambiarIdioma(idioma);
  preguntarAsistente.mockResolvedValue(respuesta({ resuelta: false }));
  pintar();
  await userEvent.click(screen.getByRole('button', { name: nombre }));
  await userEvent.type(screen.getByRole('textbox', { name: etiqueta }), 'Hola{Enter}');

  expect(await screen.findByText(noResuelta)).toBeInTheDocument();
  expect(preguntarAsistente).toHaveBeenCalledWith(expect.objectContaining({ idioma }));
});
