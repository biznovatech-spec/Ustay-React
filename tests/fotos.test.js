import { describe, test, expect } from 'vitest';
import { primeraFoto, FOTO_POR_DEFECTO } from '@/shared/fotos';

describe('primeraFoto', () => {
  test('acepta la foto como objeto con url_imagen', () => {
    expect(primeraFoto({ fotos: [{ url_imagen: 'a.jpg' }] })).toBe('a.jpg');
  });

  test('acepta la foto como texto', () => {
    expect(primeraFoto({ fotos: ['b.jpg'] })).toBe('b.jpg');
  });

  test('acepta el campo foto cuando no viene url_imagen', () => {
    expect(primeraFoto({ fotos: [{ foto: 'c.jpg' }] })).toBe('c.jpg');
  });

  test('sin fotos devuelve la imagen por defecto', () => {
    expect(primeraFoto({ fotos: [] })).toBe(FOTO_POR_DEFECTO);
    expect(primeraFoto({})).toBe(FOTO_POR_DEFECTO);
    expect(primeraFoto()).toBe(FOTO_POR_DEFECTO);
  });
});
