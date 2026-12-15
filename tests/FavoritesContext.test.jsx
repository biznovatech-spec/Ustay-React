import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FavoritesProvider, useFavorites } from '@/presentation/contexts/FavoritesContext';
import * as servicio from '@/infrastructure/services/favorite.service';

const sesion = { isAuthenticated: true, usuarioId: 4 };
vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => sesion,
  useUsuarioId: () => sesion.usuarioId,
}));

const Sonda = () => {
  const { esFavorito, alternar } = useFavorites();
  return (
    <button type="button" onClick={() => alternar(1)}>
      {esFavorito(1) ? 'guardado' : 'libre'}
    </button>
  );
};

const pintar = () =>
  render(
    <FavoritesProvider>
      <Sonda />
    </FavoritesProvider>
  );

describe('FavoritesContext', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    sesion.isAuthenticated = true;
    sesion.usuarioId = 4;
  });

  it('pide los favoritos una sola vez para toda la pagina', async () => {
    const espia = vi.spyOn(servicio, 'getFavoriteIds').mockResolvedValue({ favoritos: { 1: 9 } });

    pintar();

    expect(await screen.findByText('guardado')).toBeInTheDocument();
    expect(espia).toHaveBeenCalledTimes(1);
  });

  it('sin sesion no llama a la API y nada sale guardado', async () => {
    sesion.isAuthenticated = false;
    const espia = vi.spyOn(servicio, 'getFavoriteIds');

    pintar();

    await waitFor(() => expect(screen.getByText('libre')).toBeInTheDocument());
    expect(espia).not.toHaveBeenCalled();
  });

  it('guardar uno nuevo lo marca al momento', async () => {
    vi.spyOn(servicio, 'getFavoriteIds').mockResolvedValue({ favoritos: {} });
    vi.spyOn(servicio, 'addFavorite').mockResolvedValue({ favorito_id: 12 });

    pintar();
    await screen.findByText('libre');

    await userEvent.click(screen.getByRole('button'));

    expect(await screen.findByText('guardado')).toBeInTheDocument();
  });

  it('quitarlo lo desmarca y lo borra en el servidor', async () => {
    vi.spyOn(servicio, 'getFavoriteIds').mockResolvedValue({ favoritos: { 1: 9 } });
    const borrar = vi.spyOn(servicio, 'removeFavorite').mockResolvedValue({});

    pintar();
    await screen.findByText('guardado');

    await userEvent.click(screen.getByRole('button'));

    expect(await screen.findByText('libre')).toBeInTheDocument();
    expect(borrar).toHaveBeenCalledWith(9);
  });

  it('si el servidor falla el corazon vuelve a como estaba', async () => {
    vi.spyOn(servicio, 'getFavoriteIds').mockResolvedValue({ favoritos: {} });
    vi.spyOn(servicio, 'addFavorite').mockRejectedValue(new Error('sin red'));

    pintar();
    await screen.findByText('libre');

    await userEvent.click(screen.getByRole('button'));

    await waitFor(() => expect(screen.getByText('libre')).toBeInTheDocument());
  });
});
