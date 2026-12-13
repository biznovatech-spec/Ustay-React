import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SecurityProfile from '@/presentation/components/profile/SecurityProfile';
import * as servicio from '@/infrastructure/services/user.service';

const PERFIL = {
  usuario_id: 5,
  correo_electronico: 'diego@ustay.pe',
  correo_verificado: true,
  tiene_contrasena: true,
  tiene_google: false,
  fecha_registro: '2026-01-15T10:00:00.000Z',
};

const conPerfil = (extra = {}) =>
  vi.spyOn(servicio, 'fetchProfile').mockResolvedValue({ user: { ...PERFIL, ...extra } });

const abrirFormulario = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Cambiar' }));
};

describe('SecurityProfile', () => {
  it('lista las tres formas de entrar con su estado', async () => {
    conPerfil();
    render(<SecurityProfile />);

    expect(await screen.findByText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByText('Verificado')).toBeInTheDocument();
    expect(screen.getByText('Activa')).toBeInTheDocument();
    expect(screen.getByText('Sin enlazar')).toBeInTheDocument();
  });

  it('a quien entra solo con Google no le ofrece cambiar contrasena', async () => {
    conPerfil({ tiene_contrasena: false, tiene_google: true });
    render(<SecurityProfile />);

    await screen.findByText('Contraseña');
    expect(screen.queryByRole('button', { name: 'Cambiar' })).not.toBeInTheDocument();
    expect(screen.getByText('Enlazada')).toBeInTheDocument();
  });

  it('exige el largo minimo de la nueva contrasena', async () => {
    conPerfil();
    const cambiar = vi.spyOn(servicio, 'changePassword').mockResolvedValue({});

    render(<SecurityProfile />);
    await abrirFormulario();
    await userEvent.type(screen.getByPlaceholderText('Contraseña actual'), 'ustay123');
    await userEvent.type(screen.getByPlaceholderText(/Nueva contraseña/), 'corta');
    await userEvent.type(screen.getByPlaceholderText('Repite la nueva contraseña'), 'corta');
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));

    expect(cambiar).not.toHaveBeenCalled();
    expect(await screen.findByText(/necesita 8 caracteres/)).toBeInTheDocument();
  });

  it('no guarda si las dos nuevas no coinciden', async () => {
    conPerfil();
    const cambiar = vi.spyOn(servicio, 'changePassword').mockResolvedValue({});

    render(<SecurityProfile />);
    await abrirFormulario();
    await userEvent.type(screen.getByPlaceholderText('Contraseña actual'), 'ustay123');
    await userEvent.type(screen.getByPlaceholderText(/Nueva contraseña/), 'nueva12345');
    await userEvent.type(screen.getByPlaceholderText('Repite la nueva contraseña'), 'otra12345');
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));

    expect(cambiar).not.toHaveBeenCalled();
    expect(await screen.findByText(/no coinciden/)).toBeInTheDocument();
  });

  it('con todo correcto manda las dos contrasenas', async () => {
    conPerfil();
    const cambiar = vi.spyOn(servicio, 'changePassword').mockResolvedValue({});

    render(<SecurityProfile />);
    await abrirFormulario();
    await userEvent.type(screen.getByPlaceholderText('Contraseña actual'), 'ustay123');
    await userEvent.type(screen.getByPlaceholderText(/Nueva contraseña/), 'nueva12345');
    await userEvent.type(screen.getByPlaceholderText('Repite la nueva contraseña'), 'nueva12345');
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));

    expect(cambiar).toHaveBeenCalledWith('ustay123', 'nueva12345');
  });

  it('muestra el error del servidor', async () => {
    conPerfil();
    vi.spyOn(servicio, 'changePassword').mockRejectedValue(
      new Error('Contraseña actual incorrecta')
    );

    render(<SecurityProfile />);
    await abrirFormulario();
    await userEvent.type(screen.getByPlaceholderText('Contraseña actual'), 'malisima');
    await userEvent.type(screen.getByPlaceholderText(/Nueva contraseña/), 'nueva12345');
    await userEvent.type(screen.getByPlaceholderText('Repite la nueva contraseña'), 'nueva12345');
    await userEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));

    expect(await screen.findByText('Contraseña actual incorrecta')).toBeInTheDocument();
  });
});
