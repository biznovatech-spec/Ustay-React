import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import Footer from '@/presentation/components/Footer';
import HelpCenter from '@/presentation/components/profile/HelpCenter';
import Error404Page from '@/presentation/pages/Error404Page';
import Nosotros from '@/presentation/pages/Nosotros';
import Error404PageIMS from '@/presentation/partner/pages/Error404PageIMS';
import { universidades } from '@/infrastructure/services/geo.service';
import { cambiarIdioma } from '@/i18n';
import { CONTACTO } from '@/shared/contacto';

vi.mock('@/infrastructure/services/geo.service');

let sesion;
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

const Ruta = () => { const { pathname, search } = useLocation(); return <span data-testid="ruta">{pathname + search}</span>; };
const pintar = (pagina) => render(<MemoryRouter>{pagina}<Ruta /></MemoryRouter>);

beforeEach(() => {
  sesion = { isAuthenticated: false, user: null };
  window.scrollTo = vi.fn();
  universidades.mockResolvedValue({ universidades: [
    { universidad_id: 1, nombre: 'Universidad de Prueba', sedes: [{ sede_id: 7, nombre: 'Sede Centro' }] },
  ] });
});
afterEach(() => cambiarIdioma('es'));

describe('Ayuda', () => {
  const buscador = () => screen.getByRole('searchbox');

  it('busca sin tildes, abre lo que encuentra y deja volver a ver todo', async () => {
    pintar(<HelpCenter pagina />);
    expect(screen.getByRole('heading', { level: 1, name: 'Centro de ayuda' })).toBeInTheDocument();
    expect(document.querySelectorAll('details')).toHaveLength(13);

    await userEvent.type(buscador(), 'CONTRASENA actual');
    expect(screen.getByRole('status')).toHaveTextContent('1 respuesta');
    expect(document.querySelector('details')).toHaveAttribute('open');

    await userEvent.clear(buscador());
    await userEvent.type(buscador(), 'helicóptero');
    expect(screen.getByRole('status')).toHaveTextContent('No encontramos respuestas para «helicóptero».');
    await userEvent.click(screen.getByRole('button', { name: 'Ver todas las preguntas' }));
    expect(document.querySelectorAll('details')).toHaveLength(13);
    expect(buscador()).toHaveFocus();
  });

  it('dentro del perfil no repite el título de la página', () => {
    pintar(<HelpCenter />);
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Centro de ayuda' })).toBeInTheDocument();
  });

  it('solo enlaza a los ajustes de la cuenta con la sesión iniciada', () => {
    const enlace = () => screen.queryByRole('link', { name: 'Formas de inicio de sesión', hidden: true });
    const { unmount } = pintar(<HelpCenter pagina />);
    expect(enlace()).not.toBeInTheDocument();
    unmount();
    sesion = { isAuthenticated: true, user: { usuario_id: 1 } };
    pintar(<HelpCenter pagina />);
    expect(enlace()).toHaveAttribute('href', '/profile/security');
  });
});

describe('Nosotros', () => {
  it('explica la revisión y enlaza las sedes al catálogo, sin sugerir convenios', async () => {
    pintar(<Nosotros />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('revisados antes de publicarse');
    expect(within(screen.getByRole('region', { name: 'Qué revisamos antes de publicar' })).getAllByRole('listitem')).toHaveLength(4);
    expect(await screen.findByRole('link', { name: 'Sede Centro' })).toHaveAttribute('href', '/room?sede=7');
    expect(screen.getByText(/No indican un convenio con la universidad/)).toBeInTheDocument();
    expect(screen.queryByText(/certificado/i)).not.toBeInTheDocument();
  });

  it('si las sedes no cargan, la sección no aparece y lo demás sigue', async () => {
    universidades.mockRejectedValue(new Error('sin red'));
    pintar(<Nosotros />);
    await Promise.resolve();
    expect(screen.queryByText('Universidades que ya puedes buscar')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Habla con nosotros' })).toBeInTheDocument();
  });
});

it('el pie, la ayuda y Nosotros dan el mismo contacto', () => {
  for (const pagina of [<Footer key="pie" />, <HelpCenter key="ayuda" pagina />, <Nosotros key="nosotros" />]) {
    const { unmount } = pintar(pagina);
    expect(screen.getByText(CONTACTO.correo).closest('a')).toHaveAttribute('href', 'mailto:' + CONTACTO.correo);
    expect(screen.getByText(CONTACTO.telefono)).toBeInTheDocument();
    unmount();
  }
});

describe('una dirección que no existe', () => {
  it('deja buscar un cuarto o volver', async () => {
    pintar(<Error404Page />);
    expect(screen.getByRole('heading', { level: 1, name: 'No encontramos esta página' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/home');
    await userEvent.type(screen.getByRole('searchbox'), ' San Miguel {Enter}');
    expect(screen.getByTestId('ruta')).toHaveTextContent('/room?buscar=San%20Miguel');
  });

  it('en el panel devuelve al panel', () => {
    pintar(<Error404PageIMS />);
    expect(screen.getByRole('link', { name: 'Volver al panel' })).toHaveAttribute('href', '/IMS');
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it.each(['en', 'pt'])('se lee en %s', (idioma) => {
    cambiarIdioma(idioma);
    pintar(<Error404Page />);
    expect(screen.queryByText('No encontramos esta página')).not.toBeInTheDocument();
  });
});
