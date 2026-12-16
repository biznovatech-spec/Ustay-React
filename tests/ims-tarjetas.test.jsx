import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RoomCard from '@/presentation/partner/components/room/RoomCard';
import PropertyRoomCard from '@/presentation/partner/components/property/PropertyRoomCard';

vi.mock('@/infrastructure/services/room.service', () => ({ deleteRoom: vi.fn() }));
vi.mock('@/infrastructure/services/chat.service', () => ({ liberarReserva: vi.fn().mockResolvedValue({}) }));
vi.mock('@/infrastructure/services/property.service', () => ({
  deleteProperty: vi.fn(),
  solicitarVerificacion: vi.fn(),
}));

const cuarto = {
  cuarto_id: 7,
  nombre: 'Suite con balcon',
  precio: 910,
  periodo: 'Mensual',
  tipo_cuarto: 'Simple',
  n_piso: 2,
  valoracion: 4.5,
  disponibilidad: 1,
};

const pintarCuarto = (extra = {}) =>
  render(
    <MemoryRouter>
      <RoomCard cuarto={{ ...cuarto, ...extra }} avisar={() => {}} onDeleted={() => {}} />
    </MemoryRouter>
  );

describe('tarjeta de cuarto del panel', () => {
  it('un cuarto reservado se distingue de uno retirado, y dice por quien', () => {
    const { container } = pintarCuarto({
      disponibilidad: 0,
      reserva: { reserva_id: 3, reservado_por: 'Diego Huaman' },
    });

    expect(container.querySelector('.ims-estado-reservado')).toHaveTextContent('Reservado');
    expect(screen.getByText(/Diego Huaman/)).toBeInTheDocument();
    // sin esta salida el cuarto se queda apartado para siempre
    expect(screen.getByRole('button', { name: 'Liberar' })).toBeInTheDocument();
  });

  it('sin reserva no aparece nada de liberar', () => {
    pintarCuarto();

    expect(screen.queryByRole('button', { name: 'Liberar' })).not.toBeInTheDocument();
  });

  it('el precio se lee entero, con su periodo', () => {
    const { container } = pintarCuarto();

    // antes el precio era una linea mas de la lista "Precio: S/ 910"
    expect(container.querySelector('.ims-precio')).toHaveTextContent('S/ 910/Mensual');
  });

  it('el estado se distingue sin depender del color', () => {
    const { container } = pintarCuarto({ disponibilidad: 0 });

    const estado = container.querySelector('.ims-estado');
    expect(estado).toHaveTextContent('No disponible');
    expect(estado.className).toContain('ims-estado-no');
  });

  it('editar y eliminar siguen siendo alcanzables por su nombre', () => {
    pintarCuarto();

    expect(screen.getByLabelText('Editar Suite con balcon')).toBeInTheDocument();
    expect(screen.getByLabelText('Eliminar Suite con balcon')).toBeInTheDocument();
  });
});

describe('tarjeta de propiedad del panel', () => {
  const propiedad = {
    propiedad_id: 3,
    nombre: 'Casa Lince',
    direccion: 'Jiron A 123',
    n_pisos: 3,
    total_cuartos: 6,
    estado_verificacion: 'verificado',
  };

  it('la direccion y el recuento siguen visibles', () => {
    render(
      <MemoryRouter>
        <PropertyRoomCard propiedad={propiedad} numero={1} onCambio={() => {}} />
      </MemoryRouter>
    );

    expect(screen.getByText('Jiron A 123')).toBeInTheDocument();
    expect(screen.getByText('Cuartos: 6')).toBeInTheDocument();
  });

  it('el estado de la propiedad lleva su propio tono', () => {
    const { container } = render(
      <MemoryRouter>
        <PropertyRoomCard propiedad={{ ...propiedad, estado_verificacion: 'pendiente' }} numero={1} onCambio={() => {}} />
      </MemoryRouter>
    );

    expect(container.querySelector('.ims-estado')).toBeInTheDocument();
  });
});

describe('el enlace que cubre la tarjeta', () => {
  it('no se escapa de su tarjeta', async () => {
    const { readFile } = await import('node:fs/promises');
    const hoja = await readFile('src/presentation/partner/ims.css', 'utf8');

    // el titulo se estira con un ::after absoluto para que toda la tarjeta
    // sea pulsable; si la tarjeta no esta posicionada, ese rectangulo crece
    // hasta cubrir la pagina y se traga las pestanas del panel
    const estirado = /\.ims-card h2 a::after\s*{[^}]*position:\s*absolute/.test(hoja);
    const contenida = /\.ims-card\s*{[^}]*position:\s*relative/.test(hoja);

    expect(estirado).toBe(true);
    expect(contenida).toBe(true);
  });
});

describe('la marca sobre la foto', () => {
  it('dice de que habla el numero, no lo deja suelto', () => {
    pintarCuarto();
    const marca = document.querySelector('.ims-marca');
    expect(marca).toHaveTextContent('Piso 2');
    expect(marca.textContent.trim()).not.toBe('2');
  });

  it('sin piso no dibuja la marca', () => {
    pintarCuarto({ n_piso: null });
    expect(document.querySelector('.ims-marca')).toBeNull();
  });
});
