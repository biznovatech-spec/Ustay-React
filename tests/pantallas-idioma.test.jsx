import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ModalLogin from '@/presentation/components/ModalLogin';
import CasaPublica from '@/presentation/pages/CasaPublica';
import ResenasCuarto from '@/presentation/components/room/room-detail/ResenasCuarto';
import ComentariosPropiedad from '@/presentation/components/room/room-detail/ComentariosPropiedad';
import { api } from '@/infrastructure/http';
import { traducirError } from '@/shared/errores';
import { cambiarIdioma } from '@/i18n';

vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => ({ login: vi.fn(), aplicarSesion: vi.fn() }) }));

describe('las pantallas en portugues', () => {
  afterEach(() => cambiarIdioma('es'));

  it('el acceso traduce tambien el error del servidor', async () => {
    cambiarIdioma('pt');
    vi.spyOn(api, 'post').mockRejectedValue(new Error('Demasiados intentos, espera unos minutos.'));
    render(<ModalLogin isOpen onClose={vi.fn()} />);
    document.querySelector('dialog').setAttribute('open', '');

    expect(screen.getByRole('heading', { name: 'Entre ou crie sua conta' })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Endereço de e-mail'), 'prueba@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Muitas tentativas, espere alguns minutos.');
  });

  it('el registro conserva los enlaces legales dentro de la frase', async () => {
    cambiarIdioma('pt');
    vi.spyOn(api, 'post').mockResolvedValueOnce({ existente: false }).mockResolvedValueOnce({})
      .mockResolvedValueOnce({ paso: 'registro', permiso: 'prueba' });
    render(<ModalLogin isOpen onClose={vi.fn()} />);
    document.querySelector('dialog').setAttribute('open', '');
    await userEvent.type(screen.getByLabelText('Endereço de e-mail'), 'prueba@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await userEvent.type(await screen.findByLabelText('Código de seis dígitos'), '123456');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(await screen.findByRole('link', { name: 'termos e condições' })).toHaveAttribute('href', '/legal/terms');
    expect(screen.getByRole('link', { name: 'política de privacidade' })).toHaveAttribute('href', '/legal/privacy');
  });

  it('la ficha de la casa traduce los pisos y el periodo', async () => {
    cambiarIdioma('pt');
    window.scrollTo = vi.fn();
    vi.spyOn(api, 'get').mockResolvedValue({
      propiedad: { propiedad_id: 1, zona: 'Lince', n_pisos: 3, fotos: [] },
      cuartos: [{ cuarto_id: 7, precio: 500, moneda: 'PEN', periodo: 'Mensual' }],
    });
    render(<MemoryRouter initialEntries={['/casa/1']}><Routes><Route path="/casa/:id" element={<CasaPublica />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Casa em Lince' })).toBeInTheDocument();
    expect(screen.getByText('3 andares')).toBeInTheDocument();
    expect(screen.getByText(/\/ Mensal/)).toBeInTheDocument();
  });

  it('el aviso de un comentario sigue al idioma si se cambia despues', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ items: [] });
    vi.spyOn(api, 'put').mockResolvedValue({ comentario_id: 7 });
    render(<ComentariosPropiedad id={3} puedeComentar />);
    await userEvent.type(screen.getByLabelText('Tu comentario'), 'Hola');
    await userEvent.click(screen.getByRole('button', { name: 'Publicar comentario' }));
    await screen.findByText('Comentario guardado.');
    cambiarIdioma('en');
    expect(await screen.findByText('Comment saved.')).toBeInTheDocument();
  });

  it('el formulario de reseñas traduce botones, aviso y error', async () => {
    cambiarIdioma('pt');
    vi.spyOn(api, 'get').mockImplementation(async url => url.includes('/mia/') ? { resena: null } : { items: [] });
    vi.spyOn(api, 'put').mockRejectedValueOnce(new Error('La calificación va del 1 al 5')).mockResolvedValue({ valoracion: 4 });
    render(<ResenasCuarto id={7} puedeResenar />);
    expect(await screen.findByText('Ainda não há avaliações deste quarto.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quer adicionar uma avaliação?' }));
    await userEvent.click(screen.getByRole('radio', { name: 'Avaliar com 4 estrelas' }));
    await userEvent.click(screen.getByRole('button', { name: 'Salvar avaliação' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('A nota vai de 1 a 5');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar avaliação' }));
    expect(await screen.findByText('Avaliação salva.')).toBeInTheDocument();
  });

  it('un error desconocido se muestra tal cual', () => {
    cambiarIdioma('en');
    expect(traducirError('Algo nuevo')).toBe('Algo nuevo');
  });
});
