import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Header from '@/presentation/partner/components/Header';
import Navbar from '@/presentation/partner/components/Navbar';

it('mantiene la misma barra IMS al cambiar entre secciones', async () => {
  render(<MemoryRouter initialEntries={['/IMS/property']}><Header /><Navbar /></MemoryRouter>);
  const barra = screen.getByRole('banner');
  const salida = screen.getByRole('link', { name: 'Ir a vista de usuario' });
  expect(salida).toHaveAttribute('href', '/home');
  for (const name of ['Dashboard', 'Cuartos', 'Promociones', 'Seguridad', 'Soporte', 'Propiedad']) {
    const enlace = screen.getByRole('link', { name });
    await userEvent.click(enlace);
    expect(enlace).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('banner')).toBe(barra);
    expect(screen.getByRole('link', { name: 'Ir a vista de usuario' })).toBe(salida);
  }
});
