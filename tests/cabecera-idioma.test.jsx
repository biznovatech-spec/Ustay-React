import { describe, it, expect, afterEach, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Header from '@/presentation/components/Header';
import { CLAVE_IDIOMA, cambiarIdioma } from '@/i18n';

const sesion = { user: { nombre: 'Lucia', apellido_pa: 'Ramos', foto: null }, isAuthenticated: true, logout: vi.fn() };
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => ({ abierto: false, setAbierto: vi.fn(), sinLeer: 3 }) }));
vi.mock('@/presentation/components/ModalLogin', () => ({ default: () => null }));

const pintar = () => render(<MemoryRouter initialEntries={['/room']}><Header /></MemoryRouter>);
const selector = () => screen.getByRole('button', { name: /^(Idioma|Language):/ });

describe('el idioma en la cabecera', () => {
  afterEach(() => cambiarIdioma('es'));

  it('elegir portugues traduce la cabecera, se guarda y cierra la lista', async () => {
    pintar();
    await userEvent.click(selector());
    expect(screen.getByRole('button', { name: 'Español' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Português' }));

    expect(screen.getByRole('link', { name: 'Explorar quartos' })).toBeInTheDocument();
    expect(localStorage.getItem(CLAVE_IDIOMA)).toBe('pt');
    expect(screen.queryByRole('button', { name: 'English' })).not.toBeInTheDocument();
    expect(selector()).toHaveFocus();
  });

  it('solo hay un desplegable abierto y Escape lo cierra', async () => {
    pintar();
    await userEvent.click(selector());
    await userEvent.click(screen.getByText('Lucia'));
    expect(screen.queryByRole('button', { name: 'English' })).not.toBeInTheDocument();
    expect(screen.getByText('Mi Perfil')).toBeInTheDocument();

    await userEvent.click(selector());
    expect(screen.queryByText('Mi Perfil')).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'English' })).not.toBeInTheDocument();
  });

  it('con sesion muestra los mensajes con lo que falta leer', () => {
    pintar();
    expect(screen.getByRole('button', { name: /^Mensajes: .*3/ })).toHaveTextContent('3');
  });

  it('es transparente sobre la foto y solida al bajar', () => {
    pintar();
    const barra = screen.getByRole('banner');
    expect(barra).toHaveAttribute('data-sobre-foto');
    window.scrollY = 200;
    fireEvent.scroll(window);
    expect(barra).not.toHaveAttribute('data-sobre-foto');
    window.scrollY = 0;
  });
});
