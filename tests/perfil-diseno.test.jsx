import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProfilePage from '@/presentation/pages/ProfilePage';
import { SettingRow, EditForm } from '@/presentation/components/profile/piezas';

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

describe('editar una fila', () => {
  const pintarEdicion = (guardando = false) =>
    render(
      <SettingRow etiqueta="Nombres" valor="Diego" onEditar={() => {}}>
        <EditForm onGuardar={() => {}} onCancelar={() => {}} guardando={guardando}>
          <input className="profile-field" defaultValue="Diego" />
        </EditForm>
      </SettingRow>
    );

  it('guardar y cancelar no pesan lo mismo', () => {
    const { container } = pintarEdicion();

    // guardar es lo que se hace; cancelar es la salida, y una salida
    // con el mismo peso que la accion hace dudar de cual es cual
    expect(container.querySelector('.profile-boton-icono-ok')).toBeInTheDocument();
    expect(container.querySelector('.profile-boton-icono-no')).toBeInTheDocument();
  });

  it('las acciones van al costado del campo, no debajo', () => {
    const { container } = pintarEdicion();

    // dos botones apilados debajo empujan todo lo que viene despues
    expect(container.querySelector('.profile-edit-linea')).toBeInTheDocument();
    expect(container.querySelector('.profile-edit-campos input')).toBeInTheDocument();
  });

  it('se llega a guardar y a cancelar por su nombre', () => {
    pintarEdicion();

    // son iconos: sin nombre nadie sabria cual es cual
    expect(screen.getByRole('button', { name: /guardar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument();
  });

  it('un formulario con su propia accion sigue con el boton escrito', () => {
    const { container } = render(
      <EditForm onGuardar={() => {}} onCancelar={() => {}} textoGuardar="Cambiar contrasena">
        <input className="profile-field" type="password" />
      </EditForm>
    );

    expect(container.querySelector('.profile-edit-linea')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar contrasena' })).toBeInTheDocument();
  });

  it('mientras guarda no se puede guardar dos veces', () => {
    const { container } = pintarEdicion(true);

    expect(container.querySelector('.profile-boton-icono-ok')).toBeDisabled();
  });

  it('el campo se ve como el resto del perfil', () => {
    const { container } = pintarEdicion();

    expect(container.querySelector('input.profile-field')).toBeInTheDocument();
  });
});

describe('cambiar de apartado', () => {
  it('la pagina sube al abrir otro apartado', async () => {
    const subidas = [];
    window.scrollTo = (opciones) => subidas.push(opciones);

    const { rerender } = render(
      <MemoryRouter initialEntries={['/profile/information']}>
        <Routes>
          <Route path="/profile" element={<ProfilePage />}>
            <Route path="information" element={<p>uno</p>} />
            <Route path="language" element={<p>dos</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    // quien venia leyendo el final de un apartado abria el siguiente
    // por la mitad, porque la pagina se quedaba donde estaba
    rerender(
      <MemoryRouter initialEntries={['/profile/language']}>
        <Routes>
          <Route path="/profile" element={<ProfilePage />}>
            <Route path="information" element={<p>uno</p>} />
            <Route path="language" element={<p>dos</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(subidas.at(-1)).toMatchObject({ top: 0 });
  });
});

describe('la fila abierta', () => {
  it('se separa del resto mientras se edita', () => {
    const { container } = render(
      <SettingRow etiqueta="Nombres" valor="Diego" onEditar={() => {}}>
        <EditForm onGuardar={() => {}} onCancelar={() => {}}>
          <input className="profile-field" defaultValue="Diego" />
        </EditForm>
      </SettingRow>
    );

    expect(container.querySelector('.profile-row-editando')).toBeInTheDocument();
  });

  it('escapar cierra la edicion sin guardar', () => {
    let cerrada = false;
    let guardada = false;
    const { container } = render(
      <EditForm onGuardar={() => { guardada = true; }} onCancelar={() => { cerrada = true; }}>
        <input className="profile-field" defaultValue="Diego" />
      </EditForm>
    );

    fireEvent.keyDown(container.querySelector('form'), { key: 'Escape' });

    expect(cerrada).toBe(true);
    expect(guardada).toBe(false);
  });
});
