import { it, vi, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterRoom from '@/presentation/partner/components/room/RegisterRoom';
import { createRoom } from '@/infrastructure/services/room.service';
import { subirImagen } from '@/infrastructure/cloudinary/upload';

vi.mock('@/infrastructure/services/room.service', () => ({ createRoom: vi.fn() }));
vi.mock('@/infrastructure/cloudinary/upload', () => ({ subirImagen: vi.fn(async f => 'https://example.org/' + f.name) }));

it('registra un cuarto, conserva datos y reintenta sin repetir fotos', async () => {
  const user = userEvent.setup();
  const cerrar = vi.fn();
  const boton = name => screen.getByRole('button', { name });
  const click = (name = 'Continuar') => user.click(boton(name));
  const campo = screen.getByLabelText;
  URL.createObjectURL = () => 'blob:foto';
  URL.revokeObjectURL = vi.fn();
  render(<RegisterRoom propiedadId={9} direccion="Av. Lima" pisos={2} onClose={cerrar} />);
  expect(boton('Iniciar registro')).toBeDisabled();
  const dialog = document.querySelector('dialog');
  dialog.showModal = () => dialog.setAttribute('open', '');
  dialog.close = () => dialog.removeAttribute('open');
  await click(/Términos/);
  await click('Aceptar términos');
  await click('Iniciar registro');
  await user.type(campo('Título del anuncio'), 'Cuarto luminoso');
  expect(boton('Continuar')).toBeDisabled();
  await user.type(campo('Descripción'), 'Vista al parque');
  await click();
  const fotos = ['a', 'b', 'c'].map(n => new File(['foto'], n + '.jpg', {type: 'image/jpeg'}));
  await user.upload(campo('Seleccionar fotos'), fotos);
  await click('Quitar foto 1');
  await click();
  await user.click(screen.getByRole('combobox', { name: 'Tipo de cuarto' }));
  await user.click(screen.getByRole('option', { name: 'Simple' }));
  await user.type(campo('Dimensiones'), '12 m²');
  const piso = screen.getByRole('combobox', { name: 'Piso' });
  await user.click(piso);
  expect(screen.getAllByRole('option')).toHaveLength(3);
  await user.click(screen.getByRole('option', { name: '2' }));
  await user.type(campo('Número de cuarto'), '201');
  await click();
  await user.type(campo('Precio en soles'), '-2');
  expect(boton('Continuar')).toBeDisabled();
  await user.clear(campo('Precio en soles'));
  await user.type(campo('Precio en soles'), '450,50');
  await click();
  await user.type(campo('Información adicional'), 'Sin garantía');
  await click();
  expect(boton('Continuar')).toBeDisabled();
  await click('Luz');
  await click('WiFi');
  await click();
  await user.type(campo('WiFi'), 'Incluido');
  await click('Atrás');
  await click('Luz');
  await click();
  expect(screen.getByDisplayValue('Incluido')).toBeInTheDocument();
  createRoom.mockRejectedValueOnce(new Error('Reintentar')).mockResolvedValueOnce({});
  await click('Finalizar registro');
  expect(await screen.findByRole('alert')).toHaveTextContent('Reintentar');
  await click('Finalizar registro');
  expect(subirImagen).toHaveBeenCalledTimes(2);
  expect(createRoom).toHaveBeenLastCalledWith(expect.objectContaining({
    propiedad_id: 9, n_piso: 2, n_cuarto: 201, precio: '450.50', periodo: 'Mensual',
    servicios: ['wifi'], serviceDetails: { wifi: 'Incluido' },
    fotos: ['https://example.org/b.jpg', 'https://example.org/c.jpg'],
  }));
  await click('Ver mis cuartos');
  expect(cerrar).toHaveBeenCalledOnce();
}, 20000);
