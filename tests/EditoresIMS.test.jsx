import { afterEach, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import EditProperty from '@/presentation/partner/components/property/EditProperty';
import EditRoom from '@/presentation/partner/components/room/EditRoom';
import * as propiedades from '@/infrastructure/services/property.service';
import * as cuartos from '@/infrastructure/services/room.service';

vi.mock('@/infrastructure/cloudinary/upload', () => ({ subirImagenes: async () => [] }));
vi.mock('@/presentation/partner/components/MapSelector', () => ({ default: () => null }));
afterEach(() => vi.restoreAllMocks());

function abrir(editor) {
  render(<MemoryRouter initialEntries={['/editar/7']}><Routes>
    <Route path="/editar/:id" element={editor} />
  </Routes></MemoryRouter>);
}

it('actualiza la dirección y mantiene la foto restante', async () => {
  vi.spyOn(propiedades, 'getPropertyById').mockResolvedValue({
    propiedad: { propiedad_id: 7, direccion: 'Calle A', n_pisos: 2, foto: 'a.jpg', foto_2: 'b.jpg' },
  });
  const guardar = vi.spyOn(propiedades, 'updateProperty').mockResolvedValue({});
  abrir(<EditProperty />);
  await userEvent.type(await screen.findByDisplayValue('Calle A'), ' 123');
  await userEvent.click(screen.getByLabelText('Quitar foto 1'));
  await userEvent.click(screen.getByText('Actualizar'));
  await waitFor(() => expect(guardar).toHaveBeenCalledWith('7', expect.objectContaining({
    direccion: 'Calle A 123', n_pisos: 2, foto: 'b.jpg', foto_2: null,
  })));
});

it('guarda precio decimal y disponibilidad del cuarto desde el panel de acciones', async () => {
  vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue({
    cuarto: { nombre: 'Suite', precio: 300, disponibilidad: 1 }, fotos: [{ url_imagen: 'a.jpg' }],
  });
  const guardar = vi.spyOn(cuartos, 'updateRoom').mockResolvedValue({});
  abrir(<EditRoom />);
  const precio = await screen.findByDisplayValue('300');
  await userEvent.clear(precio);
  await userEvent.type(precio, '350.75');
  await userEvent.click(screen.getByLabelText('Estado'));
  await userEvent.click(screen.getByRole('option', { name: 'No disponible' }));
  await userEvent.click(screen.getByText('Actualizar'));
  await waitFor(() => expect(guardar).toHaveBeenCalledWith('7', expect.objectContaining({
    precio: '350.75', disponibilidad: 0, fotos: ['a.jpg'],
  })));
});

it('cada servicio se marca, se cobra y se detalla en su línea sin perder los que ya tenía', async () => {
  vi.spyOn(cuartos, 'fetchRoomById').mockResolvedValue({
    cuarto: { nombre: 'Suite', precio: 300, disponibilidad: 1 }, fotos: [],
    servicios: [{ servicio: 'luz', modalidad_cobro: 'consumo', descripcion: 'Medidor propio' }, { servicio: 'lavanderia', modalidad_cobro: null, descripcion: 'Los sábados' }],
  });
  const guardar = vi.spyOn(cuartos, 'updateRoom').mockResolvedValue({});
  abrir(<EditRoom />);
  expect(await screen.findByLabelText('Detalle: Luz')).toHaveValue('Medidor propio');
  expect(screen.getByLabelText('Cómo se cobra: Luz')).toHaveValue('consumo');
  expect(screen.queryByLabelText('Detalle: Agua')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Agua' }));
  await userEvent.selectOptions(screen.getByLabelText('Cómo se cobra: Agua'), 'Incluido en el precio');
  await userEvent.click(screen.getByText('Actualizar'));
  await waitFor(() => expect(guardar).toHaveBeenCalledWith('7', expect.objectContaining({
    servicios: ['luz', 'lavanderia', 'agua'], cobros: { luz: 'consumo', lavanderia: null, agua: 'incluido' },
    serviceDetails: { luz: 'Medidor propio', lavanderia: 'Los sábados' },
  })));
});

it('avisa si la API acepta el guardado pero todavía devuelve el nombre anterior', async () => {
  vi.spyOn(propiedades, 'getPropertyById').mockResolvedValue({
    propiedad: { propiedad_id: 7, nombre: 'Casa anterior', direccion: 'Calle A', n_pisos: 2 },
  });
  vi.spyOn(propiedades, 'updateProperty').mockResolvedValue({});
  abrir(<EditProperty />);
  const nombre = await screen.findByDisplayValue('Casa anterior');
  await userEvent.clear(nombre);
  await userEvent.type(nombre, 'Casa nueva');
  await userEvent.click(screen.getByText('Actualizar'));
  expect(await screen.findByText(/La API no confirmó todos los cambios/)).toBeInTheDocument();
  expect(nombre).toHaveValue('Casa nueva');
});

it('confirma los cambios junto al botón y actualiza la vista previa', async () => {
  const anterior = { propiedad_id: 7, nombre: 'Casa anterior', direccion: 'Calle A', n_pisos: 2 };
  vi.spyOn(propiedades, 'getPropertyById').mockResolvedValueOnce({ propiedad: anterior })
    .mockResolvedValueOnce({ propiedad: { ...anterior, nombre: 'Casa nueva' } });
  vi.spyOn(propiedades, 'updateProperty').mockResolvedValue({});
  abrir(<EditProperty />);
  const nombre = await screen.findByDisplayValue('Casa anterior');
  await userEvent.clear(nombre);
  await userEvent.type(nombre, 'Casa nueva');
  await userEvent.click(screen.getByText('Actualizar'));
  expect(await screen.findByText('Cambios guardados.')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Casa nueva' })).toBeInTheDocument();
});
