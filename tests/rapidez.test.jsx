import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Foto from '@/presentation/components/common/Foto';
import MapSelector from '@/presentation/partner/components/MapSelector';
import Daylight from '@/presentation/components/Daylight';
import { fetchRoomPublico } from '@/infrastructure/services/room.service';
import { variantes } from '@/shared/fotos';
import { escenaA } from '../vite.adelanto';
import { tituloDe } from '@/shared/titulos';
import { useTitulo } from '@/presentation/hooks/useTitulo';

vi.mock('@/presentation/partner/components/MapaLeaflet', () => ({ default: () => <div>Mapa de verdad</div> }));

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); delete globalThis.viveacaAdelanto; });

describe('fotos a la medida', () => {
  const nube = 'https://res.cloudinary.com/demo/image/upload/v1/cuartos/a.jpg';

  it('Cloudinary y las de muestra tienen versiones; de cualquier otra solo hay una', () => {
    expect(variantes(nube)).toContain('/upload/f_auto,q_auto,c_limit,w_480/v1/cuartos/a.jpg 480w');
    expect(variantes('/home/shared.webp')).toBe('/home/480/shared.webp 480w, /home/shared.webp 760w');
    for (const sola of ['https://otra.example/a.jpg', '/home/partner.webp', undefined, null]) expect(variantes(sola)).toBeUndefined();
  });

  it('si la version pequeña falla prueba la original, y solo despues avisa', () => {
    const fallo = vi.fn();
    render(<Foto src={nube} alt="Cuarto" onError={fallo} />);
    const foto = screen.getByAltText('Cuarto');
    expect(foto).toHaveAttribute('srcset');
    fireEvent.error(foto);
    expect(foto).not.toHaveAttribute('srcset');
    expect(fallo).not.toHaveBeenCalled();
    fireEvent.error(foto);
    expect(fallo).toHaveBeenCalledTimes(1);
  });
});

describe('lo pesado espera', () => {
  it('el mapa se carga recien al acercarse', async () => {
    let avisar;
    vi.stubGlobal('IntersectionObserver', class { constructor(f) { avisar = f; } observe() {} disconnect() {} });
    render(<MapSelector />);
    expect(screen.queryByText('Mapa de verdad')).toBeNull();
    avisar([{ isIntersecting: true }]);
    expect(await screen.findByText('Mapa de verdad')).toBeInTheDocument();
  });

  it('el index adelanta la misma escena que la portada va a mostrar, a cualquier hora', () => {
    vi.useFakeTimers();
    for (let media = 0; media < 48; media++) {
      vi.setSystemTime(new Date(2026, 0, 1, media >> 1, media % 2 ? 45 : 15));
      const { container, unmount } = render(<Daylight />);
      expect(container.querySelector('.scene-poster').getAttribute('src'), `${media / 2} h`).toContain(`cycle-${escenaA(media)}.webp`);
      unmount();
    }
  });
});

describe('el cuarto que el index ya pidio', () => {
  const responde = (datos) => vi.fn(async () => new Response(JSON.stringify(datos), { headers: { 'Content-Type': 'application/json' } }));

  it('se usa una sola vez y solo para ese cuarto', async () => {
    const red = responde({ de: 'red' });
    vi.stubGlobal('fetch', red);
    globalThis.viveacaAdelanto = { ruta: '/cuarto/publico/abc', datos: Promise.resolve({ de: 'index' }) };
    expect(await fetchRoomPublico('otro')).toEqual({ de: 'red' });
    expect(await fetchRoomPublico('abc')).toEqual({ de: 'index' });
    expect(await fetchRoomPublico('abc')).toEqual({ de: 'red' });
    expect(red).toHaveBeenCalledTimes(2);
  });

  it('si el adelanto fallo, lo pide de nuevo', async () => {
    vi.stubGlobal('fetch', responde({ de: 'red' }));
    globalThis.viveacaAdelanto = { ruta: '/cuarto/publico/abc', datos: Promise.resolve(null) };
    expect(await fetchRoomPublico('abc')).toEqual({ de: 'red' });
  });
});

describe('titulo de cada pagina', () => {
  it('cada ruta tiene el suyo; las fichas esperan a saber su nombre', () => {
    expect(tituloDe('/room/')).toBe('cabecera.cuartos');
    expect(tituloDe('/')).toBe('cabecera.titulo');
    expect(tituloDe('/IMS/admin/usuarios')).toBe('cabecera.miPanel');
    for (const ficha of ['/room/abc', '/casa/1', '/partner/x', '/faq']) expect(tituloDe(ficha)).toBeUndefined();
  });

  it('sin nombre todavia, la pestaña conserva el anterior', () => {
    const Pagina = ({ nombre }) => { useTitulo(nombre); return null; };
    const { rerender } = render(<Pagina nombre="Cuartos" />);
    rerender(<Pagina />);
    expect(document.title).toBe('Cuartos · Viveaca');
    rerender(<Pagina nombre="Cuarto con sol" />);
    expect(document.title).toBe('Cuarto con sol · Viveaca');
  });
});
