import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DocumentoPrivado } from '@/presentation/components/profile/DocumentoPrivado';
import AvisoTerminos from '@/presentation/components/AvisoTerminos';
import { AuthService } from '@/infrastructure/services/auth.service';
import { subirImagen } from '@/infrastructure/cloudinary/upload';
import { api } from '@/infrastructure/http';

vi.mock('@/presentation/contexts/AuthContext', () => ({ useUsuarioId: () => 5 }));

const ID = '3f0c1a52-9a55-4a51-8d3f-0a3c8b0f4e11';
const pintar = (url) => <img src={url} alt="DNI" />;

describe('las fotos del DNI', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:local');
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => { delete URL.createObjectURL; delete URL.revokeObjectURL; });

  it('una privada se pide con la sesion y se libera al salir', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue(new Blob(['x']));
    const { unmount } = render(<DocumentoPrivado valor={'documento:' + ID}>{pintar}</DocumentoPrivado>);
    expect(await screen.findByAltText('DNI')).toHaveAttribute('src', 'blob:local');
    expect(get).toHaveBeenCalledWith('/documentos/' + ID, { auth: true, como: 'blob' });
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:local');
  });

  it('las direcciones antiguas siguen viendose', () => {
    const get = vi.spyOn(api, 'get');
    render(<DocumentoPrivado valor="https://example.org/dni.jpg">{pintar}</DocumentoPrivado>);
    expect(screen.getByAltText('DNI')).toHaveAttribute('src', 'https://example.org/dni.jpg');
    expect(get).not.toHaveBeenCalled();
  });

  it('si no se puede abrir lo dice', async () => {
    vi.spyOn(api, 'get').mockRejectedValue(new Error('404'));
    render(<DocumentoPrivado valor={'documento:' + ID}>{pintar}</DocumentoPrivado>);
    expect(await screen.findByText('No se pudo abrir')).toBeInTheDocument();
  });
});

describe('las fotos publicas', () => {
  it('rechaza lo que no es foto o pesa demasiado antes de subirlo', async () => {
    global.fetch = vi.fn();
    await expect(subirImagen(new File(['x'], 'a.pdf', { type: 'application/pdf' }))).rejects.toThrow('JPG, PNG o WebP');
    const grande = new File(['x'], 'a.jpg', { type: 'image/jpeg' });
    Object.defineProperty(grande, 'size', { value: 11 * 1024 ** 2 });
    await expect(subirImagen(grande)).rejects.toThrow('10 MB');
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

describe('la vuelta de Google', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('cambia el codigo una sola vez y lo quita de la direccion', async () => {
    window.history.replaceState(null, '', '/home?google=abc');
    const sesion = { token: 't', usuario: { usuario_id: 5 } };
    const post = vi.spyOn(api, 'post').mockResolvedValue(sesion);
    const primera = AuthService.handleGoogleCallback();
    expect(window.location.search).toBe('');
    expect(await AuthService.handleGoogleCallback()).toBeNull();
    expect(await primera).toEqual(sesion);
    expect(post).toHaveBeenCalledOnce();
    expect(post).toHaveBeenCalledWith('/auth/google/canje', { codigo: 'abc' });
  });
});

describe('los terminos nuevos', () => {
  const documento = { documento_id: 8, titulo: 'Términos y condiciones', version: '1.0', ruta: '/legal/terms' };

  it('se muestran a quien no los acepto y desaparecen al aceptarlos', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({ documentos: [documento] });
    const post = vi.spyOn(api, 'post').mockResolvedValue({});
    render(<AvisoTerminos />);
    expect(await screen.findByRole('link')).toHaveAttribute('href', '/legal/terms');
    await userEvent.click(screen.getByRole('button', { name: 'Aceptar los términos' }));
    expect(post).toHaveBeenCalledWith('/legal/aceptaciones', { documento_id: 8, acepta: true }, { auth: true });
    await waitFor(() => expect(screen.queryByRole('link')).not.toBeInTheDocument());
  });

  it('sin nada pendiente no aparece', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ documentos: [] });
    const { container } = render(<AvisoTerminos />);
    await waitFor(() => expect(get).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });
});
