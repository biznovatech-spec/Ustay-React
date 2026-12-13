import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import InformationProfile from '@/presentation/components/profile/InformationProfile';
import * as servicio from '@/infrastructure/services/user.service';

const refrescarUsuario = vi.fn();
vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => ({ refrescarUsuario }),
}));

const PERFIL = {
  usuario_id: 5,
  rol_id: 1,
  nombre: 'Diego',
  apellido_pa: 'Soto',
  apellido_ma: 'Luna',
  correo_electronico: 'diego@ustay.pe',
  correo_verificado: true,
  fecha_registro: '2026-01-15T10:00:00.000Z',
  foto: null,
  google_foto: null,
};

const PARTNER = {
  ...PERFIL,
  usuario_id: 2,
  rol_id: 2,
  nombre: 'Lucia',
  apellido_pa: 'Ramos',
  telefono: '912354312',
  n_dni: '40002634',
  direccion: 'Av. Universitaria 100',
  dni_frontal: 'frontal.jpg',
  dni_trasero: '',
};

const conPerfil = (perfil) =>
  vi.spyOn(servicio, 'fetchProfile').mockResolvedValue({ user: perfil });

describe('InformationProfile', () => {
  beforeEach(() => {
    refrescarUsuario.mockClear();
  });

  it('mientras carga muestra el esqueleto', () => {
    conPerfil(PERFIL);
    render(<InformationProfile />);
    expect(screen.getByLabelText('Cargando perfil')).toBeInTheDocument();
  });

  it('sin foto muestra las iniciales del nombre', async () => {
    conPerfil(PERFIL);
    render(<InformationProfile />);

    expect(await screen.findByText('DS')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('muestra el nombre completo y el rol', async () => {
    conPerfil(PERFIL);
    render(<InformationProfile />);

    expect(await screen.findByText('Diego Soto Luna')).toBeInTheDocument();
    expect(screen.getByText('Usuario')).toBeInTheDocument();
  });

  it('a un usuario comun no le pide datos de partner', async () => {
    conPerfil(PERFIL);
    render(<InformationProfile />);

    await screen.findByText('Diego Soto Luna');
    expect(screen.queryByText('Datos de partner')).not.toBeInTheDocument();
  });

  it('a un partner le muestra su telefono y su dni', async () => {
    conPerfil(PARTNER);
    render(<InformationProfile />);

    expect(await screen.findByText('Datos de partner')).toBeInTheDocument();
    expect(screen.getByText('912354312')).toBeInTheDocument();
    expect(screen.getByText('40002634')).toBeInTheDocument();
  });

  it('guarda el nombre editado y refresca la cabecera', async () => {
    conPerfil(PERFIL);
    const guardar = vi
      .spyOn(servicio, 'updateProfile')
      .mockResolvedValue({ user: { ...PERFIL, nombre: 'Diego Alonso' } });

    render(<InformationProfile />);
    await screen.findByText('Diego Soto Luna');

    await userEvent.click(screen.getAllByRole('button', { name: /Editar/ })[0]);
    const entrada = screen.getByPlaceholderText('Nombres');
    await userEvent.clear(entrada);
    await userEvent.type(entrada, 'Diego Alonso');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(guardar).toHaveBeenCalledWith({ nombre: 'Diego Alonso' });
    await waitFor(() => expect(refrescarUsuario).toHaveBeenCalled());
  });

  it('el error del servidor se muestra tal cual', async () => {
    conPerfil(PERFIL);
    vi.spyOn(servicio, 'updateProfile').mockRejectedValue(
      new Error('El nombre no puede quedar vacío')
    );

    render(<InformationProfile />);
    await screen.findByText('Diego Soto Luna');

    await userEvent.click(screen.getAllByRole('button', { name: /Editar/ })[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('El nombre no puede quedar vacío')).toBeInTheDocument();
  });

  it('cambiar el correo pide la contrasena actual', async () => {
    conPerfil(PERFIL);
    const guardar = vi.spyOn(servicio, 'updateEmail').mockResolvedValue({ user: PERFIL });

    render(<InformationProfile />);
    await screen.findByText('Diego Soto Luna');

    const editar = screen.getAllByRole('button', { name: /Editar/ });
    await userEvent.click(editar[editar.length - 1]);
    await userEvent.type(screen.getByPlaceholderText('Nuevo correo'), 'nuevo@ustay.pe');
    await userEvent.type(screen.getByPlaceholderText('Tu contraseña actual'), 'ustay123');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(guardar).toHaveBeenCalledWith('nuevo@ustay.pe', 'ustay123');
  });

  it('cancelar cierra la edicion sin guardar', async () => {
    conPerfil(PERFIL);
    const guardar = vi.spyOn(servicio, 'updateProfile');

    render(<InformationProfile />);
    await screen.findByText('Diego Soto Luna');

    await userEvent.click(screen.getAllByRole('button', { name: /Editar/ })[0]);
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByPlaceholderText('Nombres')).not.toBeInTheDocument();
    expect(guardar).not.toHaveBeenCalled();
  });

  it('una foto de dni que falta se ofrece para subir', async () => {
    conPerfil(PARTNER);
    render(<InformationProfile />);

    await screen.findByText('Datos de partner');
    expect(screen.getByText('Subir foto')).toBeInTheDocument();
    expect(screen.getAllByText('Cambiar foto').length).toBeGreaterThan(0);
  });

  it('avisa cuando el perfil no se pudo cargar', async () => {
    vi.spyOn(servicio, 'fetchProfile').mockRejectedValue(new Error('error'));
    render(<InformationProfile />);

    expect(await screen.findByText(/No se pudo cargar tu perfil/)).toBeInTheDocument();
  });
});
