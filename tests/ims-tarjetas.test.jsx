import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RoomCard from '@/presentation/partner/components/room/RoomCard';
import PropertyRoomCard from '@/presentation/partner/components/property/PropertyRoomCard';

vi.mock('@/infrastructure/services/room.service', () => ({ deleteRoom: vi.fn() }));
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
