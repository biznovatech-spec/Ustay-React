import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LanguageProfile from '@/presentation/components/profile/LanguageProfile';
import i18n, { CLAVE_IDIOMA, cambiarIdioma } from '@/i18n';

describe('LanguageProfile', () => {
  afterEach(() => cambiarIdioma('es'));

  it('marca el idioma activo', () => {
    render(<LanguageProfile />);
    expect(screen.getByRole('button', { name: /Español/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('button', { name: /English/ })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('elegir ingles cambia el idioma de la aplicacion', async () => {
    render(<LanguageProfile />);
    await userEvent.click(screen.getByRole('button', { name: /English/ }));

    expect(i18n.language).toBe('en');
    expect(screen.getByText('Language')).toBeInTheDocument();
  });

  it('el idioma elegido se guarda en este navegador', async () => {
    render(<LanguageProfile />);
    await userEvent.click(screen.getByRole('button', { name: /English/ }));

    expect(localStorage.getItem(CLAVE_IDIOMA)).toBe('en');
  });

  it('volver a español deja la pantalla otra vez en español', async () => {
    render(<LanguageProfile />);
    await userEvent.click(screen.getByRole('button', { name: /English/ }));
    await userEvent.click(screen.getByRole('button', { name: /Español/ }));

    expect(screen.getByText('Idioma')).toBeInTheDocument();
  });

  it('marca el idioma en el html para los lectores de pantalla', async () => {
    render(<LanguageProfile />);
    await userEvent.click(screen.getByRole('button', { name: /English/ }));

    expect(document.documentElement.lang).toBe('en');
  });
});
