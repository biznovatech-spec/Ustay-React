import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CerrarCuenta from '@/presentation/components/profile/CerrarCuenta';
import * as servicio from '@/infrastructure/services/user.service';

const salir = vi.fn();

vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => ({ logout: salir }),
}));

const CON_CLAVE = { tiene_contrasena: true };
const CON_GOOGLE = { tiene_contrasena: false };

beforeEach(() => {
  salir.mockClear();
  vi.restoreAllMocks();
});

const pedirBaja = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Cerrar cuenta' }));
};

describe('cerrar la cuenta', () => {
  it('no pide nada hasta que la persona lo pide', () => {
    render(<CerrarCuenta perfil={CON_CLAVE} />);
    // el campo no puede estar a la vista desde el principio: no se deshace
    expect(screen.queryByPlaceholderText('Tu contraseña')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar cuenta' })).toBeInTheDocument();
  });

  it('avisa de que no se deshace antes de preguntar', () => {
    render(<CerrarCuenta perfil={CON_CLAVE} />);
    expect(screen.getByText(/no se puede deshacer/i)).toBeInTheDocument();
  });

  it('a quien tiene contraseña le pide la contraseña', async () => {
    const llamada = vi.spyOn(servicio, 'darDeBajaCuenta').mockResolvedValue({});
    render(<CerrarCuenta perfil={CON_CLAVE} />);
    await pedirBaja();

    await userEvent.type(screen.getByPlaceholderText('Tu contraseña'), 'ustay123');
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cerrar mi cuenta' }));

    await waitFor(() => expect(llamada).toHaveBeenCalledWith({ contrasena: 'ustay123' }));
  });

  it('a quien entró con Google le pide el correo', async () => {
    const llamada = vi.spyOn(servicio, 'darDeBajaCuenta').mockResolvedValue({});
    render(<CerrarCuenta perfil={CON_GOOGLE} />);
    await pedirBaja();

    expect(screen.queryByPlaceholderText('Tu contraseña')).not.toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Tu correo'), 'diego@ustay.pe');
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cerrar mi cuenta' }));

    await waitFor(() => expect(llamada).toHaveBeenCalledWith({ correo: 'diego@ustay.pe' }));
  });

  it('al cerrarla se sale de la sesión', async () => {
    vi.spyOn(servicio, 'darDeBajaCuenta').mockResolvedValue({});
    render(<CerrarCuenta perfil={CON_CLAVE} />);
    await pedirBaja();
    await userEvent.type(screen.getByPlaceholderText('Tu contraseña'), 'ustay123');
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cerrar mi cuenta' }));

    // quedarse dentro con un token de una cuenta que ya no existe no lleva a nada
    await waitFor(() => expect(salir).toHaveBeenCalled());
  });

  it('si el servidor dice que no, la sesión sigue abierta', async () => {
    vi.spyOn(servicio, 'darDeBajaCuenta').mockRejectedValue(new Error('La contraseña no es correcta'));
    render(<CerrarCuenta perfil={CON_CLAVE} />);
    await pedirBaja();
    await userEvent.type(screen.getByPlaceholderText('Tu contraseña'), 'otra');
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cerrar mi cuenta' }));

    expect(await screen.findByText('La contraseña no es correcta')).toBeInTheDocument();
    expect(salir).not.toHaveBeenCalled();
  });

  it('se puede dar marcha atrás', async () => {
    render(<CerrarCuenta perfil={CON_CLAVE} />);
    await pedirBaja();
    expect(screen.getByPlaceholderText('Tu contraseña')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /cancelar/i }));
    expect(screen.queryByPlaceholderText('Tu contraseña')).not.toBeInTheDocument();
  });
});
