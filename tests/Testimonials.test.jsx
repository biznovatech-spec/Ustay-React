import { describe, test, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Testimonials from '@/presentation/components/Testimonials';
import * as servicio from '@/infrastructure/services/testimonial.service';

// los huecos que laten, con o sin la guarda de movimiento reducido
const LATIDO = '[class*="animate-pulse"]';

const testimonio = (extra = {}) => ({
  testimonio_id: 1,
  nombre: 'Lucia Ramos',
  cargo: 'Partner en San Miguel',
  testimonio: 'Desde que publico en UStay alquilo mucho mas rapido.',
  avatar: null,
  foto_fondo: null,
  ...extra,
});

describe('Testimonials', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('mientras carga muestra el esqueleto, no el vacio', async () => {
    vi.spyOn(servicio, 'fetchTestimonials').mockReturnValue(new Promise(() => {}));

    const { container } = render(<Testimonials />);

    expect(screen.getByRole('heading', { name: 'Cada hogar tiene una historia.' })).toBeInTheDocument();
    expect(container.querySelectorAll(LATIDO).length).toBeGreaterThan(0);
  });

  test('con datos pinta el nombre, el cargo y el texto del partner', async () => {
    vi.spyOn(servicio, 'fetchTestimonials').mockResolvedValue([testimonio()]);

    render(<Testimonials />);

    expect(await screen.findByText('Lucia Ramos')).toBeInTheDocument();
    expect(screen.getByText('Partner en San Miguel')).toBeInTheDocument();
    expect(screen.getByText(/alquilo mucho mas rapido/)).toBeInTheDocument();
  });

  test('recorre los testimonios y permite verlos todos', async () => {
    vi.spyOn(servicio, 'fetchTestimonials').mockResolvedValue(
      ['Ana', 'Luis', 'Eva'].map((nombre, testimonio_id) => testimonio({ nombre, testimonio_id }))
    );
    render(<Testimonials />);
    expect(await screen.findByRole('figure')).toHaveTextContent('Ana');
    fireEvent.click(screen.getByRole('button', { name: 'Testimonio anterior' }));
    expect(screen.getByRole('figure')).toHaveTextContent('Eva');
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente testimonio' }));
    expect(screen.getByRole('figure')).toHaveTextContent('Ana');
    fireEvent.click(screen.getByRole('button', { name: 'Ver todos los testimonios' }));
    expect(screen.getAllByRole('figure')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Volver al carrusel' }));
    expect(screen.getAllByRole('figure')).toHaveLength(1);
  });

  test('sin avatar se dibuja la inicial del partner', async () => {
    vi.spyOn(servicio, 'fetchTestimonials').mockResolvedValue([testimonio()]);

    render(<Testimonials />);
    await screen.findByText('Lucia Ramos');

    expect(screen.getByText('L')).toBeInTheDocument();
  });

  test('con avatar se usa la foto y no la inicial', async () => {
    vi.spyOn(servicio, 'fetchTestimonials').mockResolvedValue([
      testimonio({ avatar: 'https://cloudinary.test/lucia.jpg' }),
    ]);

    render(<Testimonials />);
    await screen.findByText('Lucia Ramos');

    expect(screen.getByAltText('Lucia Ramos')).toHaveAttribute('src', 'https://cloudinary.test/lucia.jpg');
  });

  test('si la tabla esta vacia la seccion no se dibuja', async () => {
    vi.spyOn(servicio, 'fetchTestimonials').mockResolvedValue([]);

    const { container } = render(<Testimonials />);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });

  test('si la API falla la seccion desaparece en vez de romper la portada', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(servicio, 'fetchTestimonials').mockRejectedValue(new Error('500'));

    const { container } = render(<Testimonials />);

    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});
