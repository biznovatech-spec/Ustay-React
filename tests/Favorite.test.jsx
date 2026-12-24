import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Favorite from '@/presentation/components/favorite/Favorite';
import * as servicio from '@/infrastructure/services/favorite.service';

// los huecos que laten, con o sin la guarda de movimiento reducido
const LATIDO = '[class*="animate-pulse"]';

// la sesion se simula: aqui se prueba la pantalla, no el contexto
const sesion = { isAuthenticated: false, usuarioId: null };
vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => sesion,
  useUsuarioId: () => sesion.usuarioId,
}));

const navegar = vi.fn();
vi.mock('react-router-dom', async (original) => ({
  ...(await original()),
  useNavigate: () => navegar,
}));

const favoritos = {
  alternar: vi.fn().mockResolvedValue('quitado'),
  esFavorito: () => true,
  recargar: vi.fn(),
};
vi.mock('@/presentation/contexts/FavoritesContext', () => ({
  useFavorites: () => favoritos,
}));

vi.mock('@/presentation/components/ModalLogin', () => ({ default: ({ isOpen }) => (isOpen ? <p>Acceso</p> : null) }));

const pintar = () => render(<Favorite />, { wrapper: MemoryRouter });

const favorito = {
  favorito_id: 9,
  cuarto_id: 1,
  uuid: 'cuarto-uuid-1',
  nombre_cuarto: 'Cuarto con ventana',
  direccion_propiedad: 'Av. La Marina 123',
  tipo_cuarto: 'Compartido',
  periodo: 'Mensual',
  precio: '400.00',
  partner: 'Lucia Ramos',
  imagen: 'https://cloudinary.test/foto.jpg',
};

describe('Favoritos', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sesion.isAuthenticated = true;
    sesion.usuarioId = 4;
  });

  test('mientras carga no dice que no hay favoritos', () => {
    vi.spyOn(servicio, 'getFavorites').mockReturnValue(new Promise(() => {}));

    const { container } = pintar();

    expect(screen.queryByText('Todavía no guardaste ningún cuarto')).not.toBeInTheDocument();
    expect(container.querySelectorAll(LATIDO).length).toBeGreaterThan(0);
  });

  test('es la tarjeta del catalogo: nombre, zona, tipo, precio y enlace a la ficha', async () => {
    const espia = vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [{ ...favorito, zona: 'San Miguel' }] });

    pintar();

    const tarjeta = (await screen.findByText('Cuarto con ventana')).closest('article');
    expect(within(tarjeta).getByText(/San Miguel/)).toBeInTheDocument();
    expect(within(tarjeta).getByText(/Compartido/)).toBeInTheDocument();
    expect(within(tarjeta).getByText(/400/)).toBeInTheDocument();
    expect(within(tarjeta).getByRole('link')).toHaveAttribute('href', '/room/cuarto-uuid-1');
    expect(screen.getByText('Lucia Ramos')).toBeInTheDocument();
    expect(espia).toHaveBeenLastCalledWith(4, expect.objectContaining({ porPagina: 12 }));
  });

  test('cuando de verdad no hay favoritos se avisa', async () => {
    vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [] });

    pintar();

    expect(await screen.findByText('Todavía no guardaste ningún cuarto')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Explorar cuartos' })).toHaveAttribute('href', '/room');
  });

  test('sin sesion se pide iniciar sesion y no se llama a la API', async () => {
    sesion.isAuthenticated = false;
    const espia = vi.spyOn(servicio, 'getFavorites');

    pintar();

    expect(screen.getByText('Inicia sesión para ver los cuartos que guardaste')).toBeInTheDocument();
    expect(espia).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByText('Acceso')).toBeInTheDocument();
  });

  test('ordenar por precio lo pide al servidor, no se ordena aqui', async () => {
    const espia = vi
      .spyOn(servicio, 'getFavorites')
      .mockResolvedValue({ favoritos: [favorito] });

    pintar();
    await screen.findByText('Cuarto con ventana');

    await userEvent.selectOptions(screen.getByLabelText('Ordenar por precio'), 'desc');

    await waitFor(() =>
      expect(espia).toHaveBeenLastCalledWith(
        4,
        expect.objectContaining({ orden: 'precio', direccion: 'desc' })
      )
    );
  });

  test('quitar un favorito lo borra y vuelve a pedir la pagina', async () => {
    const espia = vi
      .spyOn(servicio, 'getFavorites')
      .mockResolvedValue({ favoritos: [favorito] });

    pintar();
    await screen.findByText('Cuarto con ventana');

    await userEvent.click(screen.getByLabelText('Quitar de favoritos'));

    expect(favoritos.alternar).toHaveBeenCalledWith(1);
    await waitFor(() => expect(espia).toHaveBeenCalledTimes(2));
  });

  test('comparar deja elegir dos y abre la comparacion', async () => {
    const lista = [1, 2, 3].map((n) => ({ ...favorito, favorito_id: n, cuarto_id: n, nombre_cuarto: `Cuarto ${n}` }));
    vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: lista });

    pintar();
    await userEvent.click(await screen.findByRole('button', { name: 'Comparar' }));
    const casillas = screen.getAllByRole('checkbox');
    await userEvent.click(casillas[0]);
    expect(screen.getByRole('button', { name: 'Comparar los dos' })).toBeDisabled();
    await userEvent.click(casillas[2]);

    expect(casillas[1]).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Comparar los dos' }));
    expect(navegar).toHaveBeenCalledWith('/room/compare?ids=1,3');
  });

  test('si no se pueden cargar lo dice y deja reintentar', async () => {
    const espia = vi.spyOn(servicio, 'getFavorites').mockRejectedValueOnce(new Error('sin red')).mockResolvedValue({ favoritos: [favorito] });

    pintar();
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar tus favoritos.');
    await userEvent.click(screen.getByRole('button', { name: 'Volver a intentar' }));

    expect(await screen.findByText('Cuarto con ventana')).toBeInTheDocument();
    expect(espia).toHaveBeenCalledTimes(2);
  });

  test('copiar deja el enlace del cuarto en el portapapeles', async () => {
    const user = userEvent.setup();
    const escribir = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [favorito] });

    pintar();
    await screen.findByText('Cuarto con ventana');

    await user.click(screen.getByRole('button', { name: /Copiar enlace/ }));

    expect(escribir).toHaveBeenCalledWith(expect.stringContaining('/room/cuarto-uuid-1'));
    expect(await screen.findByText('Enlace copiado')).toBeInTheDocument();
  });
});

test('un favorito que dejo de publicarse se ve, pero solo se puede quitar', async () => {
  sesion.isAuthenticated = true;
  sesion.usuarioId = 4;
  vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [{ ...favorito, publico: false }] });

  pintar();

  expect(await screen.findByText('No disponible')).toBeInTheDocument();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Copiar enlace/ })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Quitar de favoritos' })).toBeEnabled();
});
