import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ImsHeader from '@/presentation/partner/components/Header';

const sesion = { logout: vi.fn(), user: { nombre: 'Lucia', apellido_pa: 'Ramos', foto: null } };
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

const chat = { abierto: false, setAbierto: vi.fn() };
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => chat }));

const pintar = (props = {}, ruta = '/IMS/room') =>
  render(<MemoryRouter initialEntries={[ruta]}><ImsHeader {...props} /></MemoryRouter>);

describe('la barra del panel', () => {
  it('dice de que panel es segun el rol', () => {
    pintar({ rol: 'Partner' });
    expect(screen.getByText('Partner')).toBeInTheDocument();

    pintar({ rol: 'Administración', enlaces: [['/IMS/admin/resumen', 'Resumen']] });
    expect(screen.getByText('Administración')).toBeInTheDocument();
  });

  it('marca la seccion abierta, tambien dentro de un detalle', () => {
    pintar({}, '/IMS/room/26');
    expect(screen.getByRole('link', { name: 'Cuartos' })).toHaveClass('ims-activo');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveClass('ims-activo');
  });

  it('el inspector ve sus dos secciones y ninguna del partner', () => {
    pintar({
      rol: 'Inspección',
      inicio: '/IMS/inspector/pendientes',
      enlaces: [['/IMS/inspector/pendientes', 'Propiedades pendientes'], ['/IMS/inspector/historial', 'Mi historial']],
    }, '/IMS/inspector/pendientes');

    expect(screen.getByRole('link', { name: 'Propiedades pendientes' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Promociones' })).not.toBeInTheDocument();
  });

  it('separa la salida del IMS del cierre de sesión', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    pintar();
    expect(screen.queryByText('Salir del IMS')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('LR'));
    expect(screen.getByText('Mi perfil')).toHaveAttribute('href', '/profile/information');
    expect(screen.getByText('Salir del IMS')).toHaveAttribute('href', '/home');
    await userEvent.click(screen.getByText('Salir del IMS'));
    expect(sesion.logout).not.toHaveBeenCalled();
    await userEvent.click(screen.getByText('LR'));
    await userEvent.click(screen.getByText('Cerrar sesión'));
    expect(sesion.logout).toHaveBeenCalledOnce();
  });

  it('busca secciones, abre mensajes y cierra el perfil con Escape', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    pintar();
    await userEvent.type(screen.getByRole('searchbox'), 'prom{Enter}');
    expect(screen.getByText('Promociones')).toHaveAttribute('aria-current', 'page');
    await userEvent.click(screen.getByLabelText('Mensajes'));
    expect(chat.setAbierto).toHaveBeenCalledWith(true);
    await userEvent.click(screen.getByText('LR'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Salir del IMS')).not.toBeInTheDocument();
  });

  it('en pantalla estrecha el menu se abre y se cierra', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    pintar();
    const boton = screen.getByRole('button', { name: 'Abrir menú' });
    expect(boton).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(boton);
    expect(screen.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('es la misma barra al pasar de una seccion a otra', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    pintar({}, '/IMS/property');
    const barra = screen.getByRole('banner');
    const salida = screen.getByRole('button', { name: 'Menú de perfil' });

    for (const name of ['Dashboard', 'Cuartos', 'Promociones', 'Seguridad', 'Soporte', 'Propiedad']) {
      const enlace = screen.getByRole('link', { name });
      await userEvent.click(enlace);
      expect(enlace).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('banner')).toBe(barra);
      expect(screen.getByRole('button', { name: 'Menú de perfil' })).toBe(salida);
    }
  });
});
