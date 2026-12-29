import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ApiError, api } from '@/infrastructure/http';

const perfil = vi.fn();
const navegar = vi.fn();

vi.mock('@/infrastructure/services/auth.service', () => ({
  AuthService: {
    getProfile: (...args) => perfil(...args),
    handleGoogleCallback: vi.fn(),
    loginWithGoogle: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(() => Promise.reject(new Error('sin red'))),
  },
}));

vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => navegar,
}));

const { AuthProvider, useAuth } = await import('@/presentation/contexts/AuthContext');

function Mirilla() {
  const { user, isAuthenticated, loading, handleGoogleLogin, logout, renovarToken } = useAuth();
  return (
    <div>
      <span data-testid="estado">{loading ? 'cargando' : isAuthenticated ? 'dentro' : 'fuera'}</span>
      <span data-testid="nombre">{user?.nombre ?? ''}</span>
      <button onClick={() => handleGoogleLogin()}>Entrar con Google</button>
      <button onClick={logout}>Salir</button>
      <button onClick={() => renovarToken('renovado')}>Renovar</button>
    </div>
  );
}

const montar = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <Mirilla />
      </AuthProvider>
    </MemoryRouter>
  );

describe('la sesion guardada', () => {
  beforeEach(() => {
    localStorage.clear();
    perfil.mockReset();
    navegar.mockReset();
  });

  afterEach(() => localStorage.clear());

  test('sin token no hay sesion ni se pide el perfil', async () => {
    montar();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('fuera'));
    expect(perfil).not.toHaveBeenCalled();
  });

  test('con un token valido confirma quien es contra el servidor', async () => {
    localStorage.setItem('token', 'abc');
    perfil.mockResolvedValue({ user: { usuario_id: 5, nombre: 'Diego', rol_id: 1 } });

    montar();

    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('dentro'));
    expect(screen.getByTestId('nombre')).toHaveTextContent('Diego');
    expect(localStorage.getItem('userId')).toBe('5');
  });

  test('un token caducado cierra la sesion en vez de dejarla a medias', async () => {
    localStorage.setItem('token', 'vencido');
    localStorage.setItem('user', JSON.stringify({ usuario_id: 5, nombre: 'Diego' }));
    perfil.mockRejectedValue(new ApiError('Token inválido', 401));

    montar();

    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('fuera'));
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  test('un permiso negado no cierra la sesion', async () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify({ usuario_id: 5, nombre: 'Diego' }));
    perfil.mockRejectedValue(new ApiError('Acceso denegado', 403));
    montar();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('dentro'));
  });

  test('si la sesion vence en cualquier pantalla se cierra y se avisa', async () => {
    localStorage.setItem('token', 'abc');
    perfil.mockResolvedValue({ user: { usuario_id: 5, nombre: 'Diego', rol_id: 1 } });
    montar();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('dentro'));

    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ codigo: 'sesion_invalida' }) });
    await api.get('/chat/sin-leer', { auth: true }).catch(() => {});
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('fuera'));
    expect(screen.getByRole('status')).toHaveTextContent('Tu sesión terminó');
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('al salir se cierra aqui aunque el servidor no responda', async () => {
    const { AuthService } = await import('@/infrastructure/services/auth.service');
    localStorage.setItem('token', 'abc');
    perfil.mockResolvedValue({ user: { usuario_id: 5, nombre: 'Diego', rol_id: 1 } });
    montar();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('dentro'));
    screen.getByRole('button', { name: 'Salir' }).click();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('fuera'));
    expect(AuthService.logout).toHaveBeenCalled();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('renovar el token no recarga la pantalla abierta', async () => {
    localStorage.setItem('token', 'abc');
    perfil.mockResolvedValue({ user: { usuario_id: 5, nombre: 'Diego', rol_id: 1 } });
    montar();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('dentro'));
    screen.getByRole('button', { name: 'Renovar' }).click();
    await waitFor(() => expect(localStorage.getItem('token')).toBe('renovado'));
    expect(perfil).toHaveBeenCalledOnce();
    expect(screen.getByTestId('estado')).toHaveTextContent('dentro');
  });

  test('un corte de red conserva lo ultimo conocido', async () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('user', JSON.stringify({ usuario_id: 5, nombre: 'Diego' }));
    perfil.mockRejectedValue(new TypeError('Failed to fetch'));

    montar();

    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('dentro'));
    expect(localStorage.getItem('token')).toBe('abc');
  });

  test('al volver de Google la cabecera ya sabe quien entro', async () => {
    const { AuthService } = await import('@/infrastructure/services/auth.service');
    AuthService.handleGoogleCallback.mockResolvedValue({
      token: 'nuevo',
      usuario: { usuario_id: 9, nombre: 'Lucia', rol_id: 2 },
    });
    perfil.mockResolvedValue({ user: { usuario_id: 9, nombre: 'Lucia', rol_id: 2 } });

    montar();
    await waitFor(() => expect(screen.getByTestId('estado')).toHaveTextContent('fuera'));

    screen.getByRole('button', { name: 'Entrar con Google' }).click();

    await waitFor(() => expect(screen.getByTestId('nombre')).toHaveTextContent('Lucia'));
    expect(localStorage.getItem('token')).toBe('nuevo');
    expect(localStorage.getItem('userId')).toBe('9');
  });

  test('si Google falla lo explica', async () => {
    const { AuthService } = await import('@/infrastructure/services/auth.service');
    AuthService.handleGoogleCallback.mockRejectedValue(new Error('cuenta_no_enlazable'));
    montar();
    screen.getByRole('button', { name: 'Entrar con Google' }).click();
    expect(await screen.findByRole('status')).toHaveTextContent('Entra con tu contraseña');
  });
});
