import { describe, test, expect, vi, beforeEach } from 'vitest';
import { api, escucharSesionCaducada, obtenerToken } from '@/infrastructure/http/api-client';
import { ApiError } from '@/infrastructure/http/api-error';

const respuesta = (cuerpo, { ok = true, status = 200 } = {}) => ({
  ok,
  status,
  json: async () => cuerpo,
});

describe('api', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue(respuesta({ cuartos: [] }));
  });

  test('un GET no manda cuerpo', async () => {
    await api.get('/cuarto');

    const [, opciones] = global.fetch.mock.calls[0];
    expect(opciones.method).toBe('GET');
    expect(opciones.body).toBeUndefined();
  });

  test('un POST serializa el cuerpo en json', async () => {
    await api.post('/cuarto', { nombre: 'Cuarto nuevo' });

    const [, opciones] = global.fetch.mock.calls[0];
    expect(opciones.method).toBe('POST');
    expect(opciones.body).toBe('{"nombre":"Cuarto nuevo"}');
    expect(opciones.headers['Content-Type']).toBe('application/json');
  });

  test('sin auth no se manda la cabecera Authorization', async () => {
    await api.get('/cuarto');

    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  test('con auth se manda el token del almacenamiento', async () => {
    localStorage.setItem('token', 'abc123');

    await api.get('/cuarto/1', { auth: true });

    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer abc123');
  });

  test('con auth y sin token falla antes de llamar a la API', async () => {
    await expect(api.get('/cuarto/1', { auth: true })).rejects.toThrow(ApiError);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('un error de la API llega con su codigo y su mensaje', async () => {
    global.fetch.mockResolvedValue(
      respuesta({ message: 'Cuarto no encontrado' }, { ok: false, status: 404 })
    );

    await expect(api.get('/cuarto/999')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'Cuarto no encontrado',
    });
  });

  test('si el error no trae mensaje se usa el de respaldo', async () => {
    global.fetch.mockResolvedValue(respuesta(null, { ok: false, status: 500 }));

    await expect(api.get('/cuarto', { error: 'No se pudieron cargar los cuartos' })).rejects.toThrow(
      'No se pudieron cargar los cuartos'
    );
  });

  test('una respuesta que no es json no rompe el error', async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => {
        throw new Error('respuesta vacia');
      },
    });

    await expect(api.get('/cuarto')).rejects.toMatchObject({ status: 502 });
  });

  test('un corte de red llega con un mensaje entendible y sin codigo', async () => {
    global.fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(api.get('/cuarto')).rejects.toMatchObject({ name: 'ApiError', status: 0, message: expect.stringContaining('conectar') });
  });

  test('un archivo viaja tal cual, con su propio tipo', async () => {
    localStorage.setItem('token', 'abc');
    const foto = new File(['x'], 'dni.png', { type: 'image/png' });
    await api.post('/documentos/dni_frontal', foto, { auth: true });
    const [, opciones] = global.fetch.mock.calls[0];
    expect(opciones.body).toBe(foto);
    expect(opciones.headers['Content-Type']).toBe('image/png');
  });

  test('solo una sesion invalida del token actual cierra la sesion', async () => {
    const cerrar = vi.fn();
    const dejar = escucharSesionCaducada(cerrar);
    localStorage.setItem('token', 'abc');
    const rechazo = (status, cuerpo) => global.fetch.mockResolvedValueOnce(respuesta(cuerpo, { ok: false, status }));

    rechazo(403, { message: 'Acceso denegado' });
    await api.get('/x', { auth: true }).catch(() => {});
    rechazo(401, { message: 'Contraseña incorrecta' });
    await api.get('/x', { auth: true }).catch(() => {});
    expect(cerrar).not.toHaveBeenCalled();

    // el token cambio mientras la peticion viajaba
    rechazo(401, { codigo: 'sesion_invalida' });
    const vieja = api.get('/x', { auth: true }).catch(() => {});
    localStorage.setItem('token', 'nuevo');
    await vieja;
    expect(cerrar).not.toHaveBeenCalled();

    rechazo(401, { codigo: 'sesion_invalida' });
    await api.get('/x', { auth: true }).catch(() => {});
    expect(cerrar).toHaveBeenCalledOnce();
    dejar();
  });

  test('obtenerToken lee el token guardado', () => {
    expect(obtenerToken()).toBeNull();
    localStorage.setItem('token', 'xyz');
    expect(obtenerToken()).toBe('xyz');
  });
});
