import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import NotificationsProfile from '@/presentation/components/profile/NotificationsProfile';

it('cuenta qué correos llegan de verdad y no ofrece interruptores sin efecto', () => {
  render(<NotificationsProfile />);

  expect(screen.getByRole('heading', { name: 'Correos que te enviamos' })).toBeInTheDocument();
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByText('Respuesta a tu reserva')).toBeInTheDocument();
  expect(screen.getByText(/todavía no llegan por correo/)).toBeInTheDocument();
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
});
