import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchChatbot, preguntarChatbot } from '@/infrastructure/services/chatbot.service';
import { API_URL } from '@/infrastructure/config/api.config';

const peticion = () => {
  const [url, { method, headers, body }] = fetch.mock.calls.at(-1);
  return { url, method, headers, cuerpo: body && JSON.parse(body) };
};

describe('el servicio del chatbot', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('solo habla con nuestra API y pregunta sin sesión', async () => {
    await fetchChatbot();
    expect(peticion()).toMatchObject({ url: `${API_URL}/chatbot`, method: 'GET' });

    await preguntarChatbot({ mensaje: 'Hola' });
    expect(peticion()).toMatchObject({ url: `${API_URL}/chatbot/mensajes`, method: 'POST' });
    expect(peticion().cuerpo).toEqual({ message: 'Hola' });
    expect(peticion().headers).not.toHaveProperty('Authorization');
  });

  it('con sesión manda el token en la cabecera y nunca en el mensaje', async () => {
    localStorage.setItem('token', 'ficha-de-prueba');
    await preguntarChatbot({ mensaje: 'Hola', usuario: 'no debe salir' });

    expect(peticion().headers.Authorization).toBe('Bearer ficha-de-prueba');
    expect(peticion().cuerpo).toEqual({ message: 'Hola' });
  });
});
