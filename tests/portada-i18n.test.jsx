import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Hero from '@/presentation/components/Hero';
import Support from '@/presentation/components/Support';
import { cambiarIdioma } from '@/i18n';

const pintar = (componente) => render(componente, { wrapper: MemoryRouter });

describe('la portada cambia de idioma', () => {
  afterEach(() => cambiarIdioma('es'));

  it('el hero arranca en español', () => {
    pintar(<Hero />);
    expect(screen.getByText(/Empieza tu nueva etapa/)).toBeInTheDocument();
    expect(screen.getByText('Ver habitaciones')).toBeInTheDocument();
  });

  it('el hero en ingles no deja texto en español', () => {
    cambiarIdioma('en');
    pintar(<Hero />);
    expect(screen.getByText(/Start your next chapter/)).toBeInTheDocument();
    expect(screen.queryByText(/Empieza tu nueva etapa/)).not.toBeInTheDocument();
  });

  it('las tres ventajas se traducen enteras', () => {
    cambiarIdioma('en');
    pintar(<Support />);
    expect(screen.getByText('DIRECT CONTACT WITH PARTNERS')).toBeInTheDocument();
    expect(screen.getByText('VERIFIED ROOMS')).toBeInTheDocument();
    expect(screen.getByText('FAST, FRIENDLY SUPPORT')).toBeInTheDocument();
  });
});
