import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Hero from '@/presentation/components/Hero';
import Support from '@/presentation/components/Support';
import { cambiarIdioma } from '@/i18n';

vi.mock('@/presentation/assets/img/background.webp', () => ({ default: 'fondo.webp' }));

const pintar = (componente) => render(componente, { wrapper: MemoryRouter });

describe('la portada cambia de idioma', () => {
  afterEach(() => cambiarIdioma('es'));

  it('el hero arranca en español', () => {
    pintar(<Hero />);
    expect(screen.getByText(/Asegura tu cuarto/)).toBeInTheDocument();
    expect(screen.getByText('Busca ahora')).toBeInTheDocument();
  });

  it('el hero en ingles no deja texto en español', () => {
    cambiarIdioma('en');
    pintar(<Hero />);
    expect(screen.getByText(/Secure your room/)).toBeInTheDocument();
    expect(screen.queryByText(/Asegura tu cuarto/)).not.toBeInTheDocument();
  });

  it('las tres ventajas se traducen enteras', () => {
    cambiarIdioma('en');
    pintar(<Support />);
    expect(screen.getByText('DIRECT CONTACT WITH PARTNERS')).toBeInTheDocument();
    expect(screen.getByText('VERIFIED ROOMS')).toBeInTheDocument();
    expect(screen.getByText('FAST, FRIENDLY SUPPORT')).toBeInTheDocument();
  });
});
