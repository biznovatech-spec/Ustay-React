import { expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Seguridad from '@/presentation/partner/content/SecurityContent';
import { fetchProfile, changePassword, updateEmail } from '@/infrastructure/services/user.service';

const auth = vi.hoisted(() => ({ logout: vi.fn(), refrescarUsuario: vi.fn() }));
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => auth }));
vi.mock('@/infrastructure/services/user.service', () => ({
  fetchProfile: vi.fn(), changePassword: vi.fn(), updateEmail: vi.fn(),
}));
const perfil = { nombre: 'Ana', tiene_contrasena: true, correo_verificado: true, correo_electronico: 'ana@example.org' };
beforeEach(() => {
  vi.clearAllMocks();
  fetchProfile.mockResolvedValue({ user: perfil });
});
function abrir() {
  render(<MemoryRouter><Seguridad /></MemoryRouter>);
  return userEvent.setup();
}

it('valida la confirmación, permite mostrar la contraseña y limpia los campos al guardar', async () => {
  const user = abrir();
  await user.click(await screen.findByText('Cambiar contraseña'));
  await user.type(screen.getByLabelText('Contraseña actual'), 'anterior');
  await user.click(screen.getByLabelText('Mostrar contraseña actual'));
  expect(screen.getByLabelText('Contraseña actual')).toHaveAttribute('type', 'text');
  await user.type(screen.getByLabelText('Nueva contraseña'), 'nueva123');
  await user.type(screen.getByLabelText('Confirmar contraseña'), 'nueva12');
  await user.click(screen.getByText('Guardar cambios'));
  expect(screen.getByRole('alert')).toHaveTextContent('no coinciden');
  expect(changePassword).not.toHaveBeenCalled();
  await user.type(screen.getByLabelText('Confirmar contraseña'), '3');
  await user.click(screen.getByText('Guardar cambios'));
  expect(changePassword).toHaveBeenCalledWith('anterior', 'nueva123');
  expect(await screen.findByText('Contraseña actualizada.')).toBeVisible();
  expect(screen.queryByDisplayValue('nueva123')).toBeNull();
});

it('refresca el correo y muestra el nuevo estado', async () => {
  updateEmail.mockResolvedValueOnce({ user: { ...perfil, correo_electronico: 'otro@example.org', correo_verificado: false } });
  const user = abrir();
  await user.click(await screen.findByText('Cambiar correo'));
  await user.type(screen.getByLabelText('Nuevo correo electrónico'), 'otro@example.org');
  await user.type(screen.getByLabelText('Contraseña actual'), 'anterior');
  await user.click(screen.getByText('Guardar cambios'));
  expect(await screen.findByText('otro@example.org')).toBeVisible();
  expect(screen.getByText('Sin verificar')).toBeVisible();
  expect(auth.refrescarUsuario).toHaveBeenCalledOnce();
});

it('permite reintentar, respeta las cuentas Google y confirma la salida', async () => {
  fetchProfile.mockRejectedValueOnce(new Error('fallo')).mockResolvedValueOnce({ user: { ...perfil, tiene_google: true, tiene_contrasena: false } });
  const user = abrir();
  await user.click(await screen.findByText('Reintentar'));
  expect(await screen.findByText('Vinculada')).toBeVisible();
  expect(screen.queryByText('Cambiar contraseña')).toBeNull();
  await user.click(screen.getByText('Cerrar sesión'));
  await user.click(screen.getByText('Cancelar'));
  expect(auth.logout).not.toHaveBeenCalled();
  await user.click(screen.getByText('Cerrar sesión'));
  await user.click(screen.getByText('Salir'));
  expect(auth.logout).toHaveBeenCalledOnce();
});
