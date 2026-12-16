import { test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ModalLogin from '@/presentation/components/ModalLogin';

const { post, login, aplicarSesion } = vi.hoisted(() => ({
  post: vi.fn(), login: vi.fn(), aplicarSesion: vi.fn(),
}));
vi.mock('@/infrastructure/http', () => ({ api: { post } }));
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => ({ login, aplicarSesion }) }));

beforeEach(() => {
  vi.resetAllMocks();
  render(<ModalLogin isOpen onClose={vi.fn()} />);
  document.querySelector('dialog').setAttribute('open', '');
});
const email = 'prueba@example.com';
const continuar = () => userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

test('una cuenta existente pasa directamente a contraseña', async () => {
  post.mockResolvedValueOnce({ existente: true });
  await userEvent.type(screen.getByLabelText('Correo electrónico'), email);
  await continuar();
  expect(await screen.findByLabelText('Contraseña')).toBeInTheDocument();
  expect(screen.getByText('¿Olvidaste tu contraseña?')).toBeInTheDocument();
  expect(post).toHaveBeenCalledTimes(1);
});

test('una cuenta nueva confirma correo y conserva sus nombres al volver', async () => {
  post.mockResolvedValueOnce({ existente: false }).mockResolvedValueOnce({}).mockResolvedValueOnce({ paso: 'nombre', permiso: 'prueba' });
  await userEvent.type(screen.getByLabelText('Correo electrónico'), email);
  await continuar();
  await userEvent.type(await screen.findByLabelText('Código de seis dígitos'), '123456');
  await continuar();
  expect(post).toHaveBeenLastCalledWith('/usuario/acceso/comprobar', { email, codigo: '123456' });
  expect(screen.queryByLabelText('Correo electrónico')).toBeNull();
  await userEvent.type(screen.getByLabelText('Nombres'), 'Luz');
  await userEvent.type(screen.getByLabelText('Primer apellido'), 'Flores');
  await continuar();
  expect(screen.getByRole('checkbox')).not.toBeChecked();
  await userEvent.click(screen.getByLabelText('Volver'));
  expect(screen.getByLabelText('Nombres')).toHaveValue('Luz');
});
