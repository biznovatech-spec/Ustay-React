import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { RoomCard } from '@/presentation/components/room/RoomCard';

const navegar = vi.fn();
vi.mock('react-router-dom', async (original) => ({
  ...(await original()),
  useNavigate: () => navegar,
}));

const favoritos = { esFavorito: vi.fn(() => false), alternar: vi.fn().mockResolvedValue('agregado') };
vi.mock('@/presentation/contexts/FavoritesContext', () => ({
  useFavorites: () => favoritos,
}));

const cuarto = {
  cuarto_id: 7,
  uuid: 'cuarto-uuid-7',
  nombre: 'Cuarto en Alameda con pensión',
  tipo_cuarto: 'Compartido',
  direccion_propiedad: 'Lurigancho, Ñaña',
  precio: '230.00',
  periodo: 'Mensual',
  valoracion: 4,
  destacado: true,
  fotos: ['https://cloudinary.test/foto.jpg', 'https://cloudinary.test/otra.jpg'],
  servicios: [{ servicio_id: 1, servicio: 'wifi' }, { servicio_id: 2, servicio: 'Calefacción' }],
  partner: { nombre: 'Lucia', apellido: 'Ramos', foto: null },
};

const pintar = (extra = {}) =>
  render(<RoomCard cuarto={{ ...cuarto, ...extra }} />, { wrapper: MemoryRouter });

describe('RoomCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    favoritos.esFavorito.mockReturnValue(false);
  });

  it('el titulo es el nombre del cuarto y debajo va su tipo', () => {
    pintar();

    expect(screen.getByRole('heading')).toHaveTextContent('Cuarto en Alameda con pensión');
    expect(screen.getByText('Compartido')).toBeInTheDocument();
  });

  it('sin nombre cae al tipo, no deja el titulo vacio', () => {
    pintar({ nombre: null });

    expect(screen.getByRole('heading')).toHaveTextContent('Compartido');
  });

  it('muestra el precio con su periodo', () => {
    pintar();

    // en la tarjeta el precio va redondeado: los centimos no aportan nada ahi
    expect(screen.getByText('230')).toBeInTheDocument();
    expect(screen.getByText('/Mensual')).toBeInTheDocument();
  });

  it('solo marca los servicios que trae el cuarto, con tilde o sin ella', () => {
    pintar();

    expect(screen.getByTitle('WiFi')).toBeInTheDocument();
    expect(screen.getByTitle('Calefacción')).toBeInTheDocument();
    expect(screen.queryByTitle('Agua')).not.toBeInTheDocument();
  });

  it('la insignia de destacado sale solo si lo esta', () => {
    pintar();
    expect(screen.getByText('DESTACADO')).toBeInTheDocument();

    screen.getByText('DESTACADO').remove();
    pintar({ destacado: false, cuarto_id: 8 });
    expect(screen.queryByText('DESTACADO')).not.toBeInTheDocument();
  });

  it('el corazon guarda el cuarto sin abrirlo', async () => {
    pintar();

    await userEvent.click(screen.getByLabelText('Guardar en favoritos'));

    expect(favoritos.alternar).toHaveBeenCalledWith(7);
    expect(navegar).not.toHaveBeenCalled();
  });

  it('ya guardado, el corazon ofrece quitarlo', () => {
    favoritos.esFavorito.mockReturnValue(true);
    pintar();

    expect(screen.getByLabelText('Quitar de favoritos')).toBeInTheDocument();
  });

  it('pulsar la tarjeta abre el cuarto', async () => {
    pintar();

    await userEvent.click(screen.getByRole('heading'));

    expect(navegar).toHaveBeenCalledWith('/room/cuarto-uuid-7');
  });

  it('el circulo de la esquina adelanta la segunda foto del cuarto', () => {
    const { container } = pintar();
    const fotos = [...container.querySelectorAll('img')].map((i) => i.getAttribute('src'));

    expect(fotos).toContain('https://cloudinary.test/otra.jpg');
  });

  it('sin segunda foto el circulo cae en el partner', () => {
    pintar({ fotos: ['https://cloudinary.test/foto.jpg'] });

    expect(screen.getByLabelText(/Iniciales de Lucia/)).toBeInTheDocument();
  });

  it('todas las tarjetas reservan el hueco de la insignia, tenga o no', () => {
    const { container: con } = pintar();
    const { container: sin } = pintar({ destacado: false, cuarto_id: 9 });
    const hueco = (c) => c.querySelector('h3').previousElementSibling.className;

    expect(hueco(con)).toBe(hueco(sin));
    // el hueco vacio no deja texto que lean los lectores de pantalla
    expect(sin.querySelector('h3').previousElementSibling.textContent).toBe('');
  });

  it('el titulo reserva dos lineas para que las tarjetas midan lo mismo', () => {
    const { container } = pintar();

    expect(container.querySelector('h3').className).toContain('min-h-14');
  });

  it('en fila tambien muestra la direccion', () => {
    render(<RoomCard cuarto={cuarto} variante="fila" />, { wrapper: MemoryRouter });

    expect(screen.getByText('Lurigancho, Ñaña')).toBeInTheDocument();
  });
});
