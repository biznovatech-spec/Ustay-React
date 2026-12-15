import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProfilePage from '@/presentation/pages/ProfilePage';

vi.mock('@/presentation/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { rol_id: 1 } }),
}));

const pintar = (ruta = '/profile/information') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/profile" element={<ProfilePage />}>
          <Route path="information" element={<p>contenido</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );

describe('diseño del perfil', () => {
  beforeEach(() => { document.body.className = ''; });

  it('la pagina lleva la marca que aclara la cabecera', () => {
    const { container } = pintar();

    // profile.css cuelga de esta clase: sin ella la cabecera vuelve a su
    // degradado oscuro, pensado para las pantallas con foto de fondo
    expect(container.querySelector('.profile-page')).toBeInTheDocument();
  });

  it('el menu lateral sigue siendo un punto de referencia con nombre', () => {
    pintar();

    const menu = screen.getByRole('navigation');
    expect(menu).toHaveAccessibleName();
    expect(menu.querySelectorAll('a').length).toBeGreaterThan(3);
  });

  it('el apartado abierto se marca para quien no ve el color', () => {
    pintar();

    const abierto = screen.getByRole('link', { current: 'page' });
    expect(abierto).toBeInTheDocument();
  });
});
