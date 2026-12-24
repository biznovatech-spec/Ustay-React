import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { it, expect } from 'vitest';
import Soporte from '@/presentation/partner/content/SupportContent';
import { CONTACTO, enlaceWhatsApp } from '@/shared/contacto';

function abrir() {
  render(<MemoryRouter><Soporte /></MemoryRouter>);
  return userEvent.setup();
}

it('busca sin tildes y abre la respuesta con su enlace', async () => {
  const user = abrir();
  await user.type(screen.getByRole('textbox'), 'VERIFICACION inspector');
  const pregunta = screen.getByRole('button', { name: /Cómo solicito/ });
  await user.click(pregunta);
  expect(screen.getByText(/Un inspector revisará/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Ir a Propiedades' })).toHaveAttribute('href', '/IMS/property');
  await user.click(pregunta);
  expect(pregunta).toHaveAttribute('aria-expanded', 'false');
});

it('combina filtros y búsqueda y permite restablecerlos', async () => {
  const user = abrir();
  await user.click(screen.getByRole('button', { name: 'Cuartos' }));
  expect(screen.getByRole('status')).toHaveTextContent('3 preguntas');
  await user.type(screen.getByRole('textbox'), 'contraseña');
  await user.click(screen.getByText('Ver todas las preguntas'));
  expect(screen.getByRole('status')).toHaveTextContent('9 preguntas');
  await user.click(screen.getByText('Mi cuenta'));
  await user.click(screen.getByText(/Cómo cambio mi contraseña/));
  expect(screen.getByText('Abrir formas de inicio de sesión')).toHaveAttribute('href', '/profile/security');
});

it('ofrece los mismos canales que el resto de la web sin enviar consultas', () => {
  abrir();
  expect(screen.getByText('Abrir WhatsApp')).toHaveAttribute('href', enlaceWhatsApp(CONTACTO.telefono));
  expect(screen.getByText('Escribir por correo').getAttribute('href')).toContain('mailto:' + CONTACTO.correo);
});
