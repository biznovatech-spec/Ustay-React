import { describe, test, expect, beforeEach } from 'vitest';
import { guardarSesion, leerSesion, olvidarSesion } from '@/infrastructure/services/sesion';

describe('lo que la sesion deja en el navegador', () => {
  beforeEach(() => localStorage.clear());

  test('guarda el token, la cuenta y su id', () => {
    guardarSesion({ token: 'abc', usuario: { usuario_id: 7, nombre: 'Ana' } });

    expect(leerSesion()).toEqual({ token: 'abc', usuario: { usuario_id: 7, nombre: 'Ana' } });
    expect(localStorage.getItem('userId')).toBe('7');
  });

  test('acepta tambien la forma antigua con id', () => {
    guardarSesion({ token: 'abc', usuario: { id: 9 } });
    expect(localStorage.getItem('userId')).toBe('9');
  });

  test('guardar solo el token no borra la cuenta que ya habia', () => {
    guardarSesion({ token: 'abc', usuario: { usuario_id: 7 } });
    guardarSesion({ token: 'nuevo' });

    expect(leerSesion().token).toBe('nuevo');
    expect(leerSesion().usuario).toEqual({ usuario_id: 7 });
  });

  test('una cuenta ilegible no rompe la lectura', () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', '{roto');

    expect(leerSesion()).toEqual({ token: 'abc', usuario: null });
  });

  test('al salir no queda nada guardado', () => {
    guardarSesion({ token: 'abc', usuario: { usuario_id: 7 } });
    olvidarSesion();

    expect(leerSesion()).toEqual({ token: null, usuario: null });
    expect(localStorage.getItem('userId')).toBeNull();
  });
});
