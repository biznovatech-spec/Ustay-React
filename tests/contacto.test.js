import { it, expect } from 'vitest';
import { enlaceWhatsApp } from '@/shared/contacto';

it('formatea celulares de Perú y números internacionales', () => {
  expect(enlaceWhatsApp('918 955 833')).toBe('https://wa.me/51918955833');
  expect(enlaceWhatsApp('+1 202 555 0123')).toBe('https://wa.me/12025550123');
});
it('omite datos vacíos, incompletos o inválidos', () => {
  for (const valor of ['', null, '123', '918abc955833']) expect(enlaceWhatsApp(valor)).toBeNull();
});
