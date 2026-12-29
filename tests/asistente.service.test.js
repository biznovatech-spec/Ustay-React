import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchAsistente, preguntarAsistente } from '@/infrastructure/services/asistente.service';
import { API_URL } from '@/infrastructure/config/api.config';

const peticion = () => {
  const [url, { method, headers, body }] = fetch.mock.calls.at(-1);
  return { url, method, headers, cuerpo: body && JSON.parse(body) };
};

describe('el servicio del asistente', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('solo habla con nuestra API y pregunta sin sesión', async () => {
    await fetchAsistente();
    expect(peticion()).toMatchObject({ url: `${API_URL}/asistente`, method: 'GET' });

    await preguntarAsistente({ mensaje: 'Hola', idioma: 'es' });
    expect(peticion()).toMatchObject({ url: `${API_URL}/asistente/mensajes`, method: 'POST' });
    expect(peticion().cuerpo).toEqual({ mensaje: 'Hola', idioma: 'es' });
    expect(peticion().headers).not.toHaveProperty('Authorization');
  });

  it('con sesión manda el token en la cabecera y nunca en el mensaje', async () => {
    localStorage.setItem('token', 'ficha-de-prueba');
    await preguntarAsistente({ mensaje: 'Hola', idioma: 'es', conversacion: 'c1', usuario: 'no debe salir' });

    expect(peticion().headers.Authorization).toBe('Bearer ficha-de-prueba');
    expect(peticion().cuerpo).toEqual({ mensaje: 'Hola', idioma: 'es', conversacion: 'c1' });
  });
});
