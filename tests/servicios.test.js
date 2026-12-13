import { describe, test, expect } from 'vitest';
import { SERVICIOS, normalizarServicio, buscarServicio } from '@/shared/servicios';

describe('normalizarServicio', () => {
  test('quita tildes y mayusculas', () => {
    expect(normalizarServicio('Calefacción')).toBe('calefaccion');
    expect(normalizarServicio('WiFi')).toBe('wifi');
  });

  test('tolera espacios y valores vacios', () => {
    expect(normalizarServicio('  Agua  ')).toBe('agua');
    expect(normalizarServicio()).toBe('');
  });
});

describe('buscarServicio', () => {
  test('encuentra el servicio aunque venga escrito distinto', () => {
    expect(buscarServicio('Calefacción').id).toBe('calefaccion');
    expect(buscarServicio('wifi').label).toBe('WiFi');
  });

  test('cada servicio trae su icono', () => {
    SERVICIOS.forEach(({ Icono }) => expect(typeof Icono).toBe('function'));
  });

  test('un servicio desconocido devuelve nulo', () => {
    expect(buscarServicio('piscina')).toBeNull();
  });
});
