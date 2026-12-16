import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Favorite from '@/presentation/components/favorite/Favorite';
import FavoriteTable from '@/presentation/components/favorite/FavoriteTable';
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

    expect(screen.queryByText(/no tienes favoritos/i)).not.toBeInTheDocument();
    expect(container.querySelectorAll(LATIDO).length).toBeGreaterThan(0);
  });

  test('cada fila lleva el nombre, la direccion, el tipo y el precio con su periodo', async () => {
    vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [favorito] });

    pintar();

    expect(await screen.findByText('Cuarto con ventana')).toBeInTheDocument();
    expect(screen.getByText('Av. La Marina 123')).toBeInTheDocument();
    expect(screen.getByText('Compartido')).toBeInTheDocument();
    expect(screen.getByText('S/ 400.00/Mensual')).toBeInTheDocument();
  });

  test('cuando de verdad no hay favoritos se avisa', async () => {
    vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [] });

    pintar();

    await waitFor(() => expect(screen.getByText(/no tienes favoritos/i)).toBeInTheDocument());
  });

  test('sin sesion se pide iniciar sesion y no se llama a la API', async () => {
    sesion.isAuthenticated = false;
    const espia = vi.spyOn(servicio, 'getFavorites');

    pintar();

    await waitFor(() => expect(screen.getByText(/inicia sesión/i)).toBeInTheDocument());
    expect(espia).not.toHaveBeenCalled();
  });

  test('ordenar por precio lo pide al servidor, no se ordena aqui', async () => {
    const espia = vi
      .spyOn(servicio, 'getFavorites')
      .mockResolvedValue({ favoritos: [favorito] });

    pintar();
    await screen.findByText('Cuarto con ventana');

    await userEvent.click(screen.getAllByLabelText('Ordenar por precio')[1]);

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

  test('el boton de abrir lleva al cuarto', async () => {
    vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [favorito] });

    pintar();
    await screen.findByText('Cuarto con ventana');

    await userEvent.click(screen.getByLabelText('Ver el cuarto'));

    expect(navegar).toHaveBeenCalledWith('/room/cuarto-uuid-1');
  });

  test('copiar deja el enlace del cuarto en el portapapeles', async () => {
    const user = userEvent.setup();
    const escribir = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    vi.spyOn(servicio, 'getFavorites').mockResolvedValue({ favoritos: [favorito] });

    pintar();
    await screen.findByText('Cuarto con ventana');

    await user.click(screen.getByLabelText('Copiar enlace'));

    expect(escribir).toHaveBeenCalledWith(expect.stringContaining('/room/cuarto-uuid-1'));
    expect(await screen.findByText('Enlace copiado')).toBeInTheDocument();
  });
});

describe('un favorito que ya no se puede abrir', () => {
  test('no deja pulsar el nombre ni los botones de enlace', async () => {
    const cerrado = { ...favorito, publico: false };
    render(
      <FavoriteTable
        favoritos={[cerrado]}
        orden="asc"
        onOrden={() => {}}
        onQuitar={() => {}}
        onCopiar={() => {}}
        onAbrir={() => {}}
        paginacion={{ pagina: 1, totalPaginas: 1, total: 1 }}
        onPageChange={() => {}}
      />,
      { wrapper: MemoryRouter }
    );

    expect(screen.getByText('No disponible')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: cerrado.nombre_cuarto })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver el cuarto' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Copiar enlace' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Quitar de favoritos' })).toBeEnabled();
  });
});
