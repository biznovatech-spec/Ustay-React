import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { RoomDetail } from '@/presentation/components/room/RoomDetail';
import { api } from '@/infrastructure/http';
import * as roomService from '@/infrastructure/services/room.service';

// el mapa necesita medidas reales del navegador y aqui no aporta nada
vi.mock('@/presentation/partner/components/MapSelector', () => ({
  default: () => <div data-testid="mapa" />,
}));

const sesion = { isAuthenticated: true, user: { rol_id: 1 } };
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));

// el boton de escribir al propietario vive en el contexto del chat
export const escribir = vi.fn();
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => ({ escribirSobreCuarto: escribir }) }));

const favoritos = { esFavorito: () => false, alternar: vi.fn().mockResolvedValue('agregado') };
vi.mock('@/presentation/contexts/FavoritesContext', () => ({
  useFavorites: () => favoritos,
}));

const cuarto = {
  cuarto_id: 7,
  uuid: 'cuarto-uuid-7',
  nombre: 'Cuarto en Alameda con pensión',
  tipo_cuarto: 'Cuarto',
  direccion_propiedad: 'Lurigancho, Ñaña, San Francisco, 14 - 13',
  descripcion: 'Cuarto acogedor y amueblado.',
  precio: '230.00',
  periodo: 'Mensual',
  valoracion: 4,
  disponibilidad: true,
  destacado: true,
  dimensiones: '2 m x 3 m',
  n_piso: '1er piso',
  n_cuarto: '102',
  reglas: 'No se permiten mascotas, Evitar ruidos fuertes',
  informacion_adicional: 'Cerca de la UPeU',
  latitud: null,
  longitud: null,
  partner: { nombre: 'Ana', apellido: 'Nuñez', telefono: '982809099', correo_contacto: 'ana@ustay.pe' },
};

const UbicacionActual = () => <output>{useLocation().pathname}</output>;
const pintar = (ruta = '/room/cuarto-uuid-7') => render(<MemoryRouter initialEntries={[ruta]}>
  <Routes><Route path="/room/:referencia" element={<><RoomDetail /><UbicacionActual /></>} /></Routes>
</MemoryRouter>);

describe('RoomDetail', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
    HTMLDialogElement.prototype.close ??= function () { this.open = false; };
    sesion.isAuthenticated = true;
    sesion.user = { rol_id: 1 };
    vi.spyOn(api, 'get').mockResolvedValue({ items: [] });
    vi.spyOn(api, 'post').mockResolvedValue(null);
    vi.spyOn(roomService, 'fetchRoomPublico').mockResolvedValue({
      cuarto,
      servicios: [{ servicio_id: 1, servicio: 'wifi', descripcion: 'Si' }],
      fotos: ['https://cloudinary.test/foto.jpg'],
    });
    vi.spyOn(roomService, 'fetchRooms').mockResolvedValue({ cuartos: [] });
    vi.spyOn(roomService, 'fetchMiResena').mockResolvedValue({ resena: { calificacion: 4 } });
  });

  it('el titulo y la miga de pan llevan el nombre del cuarto', async () => {
    pintar();

    expect(
      await screen.findByRole('heading', { name: 'Cuarto en Alameda con pensión' })
    ).toBeInTheDocument();
  });

  it('el panel dice si esta disponible y si esta destacado', async () => {
    pintar();

    expect(await screen.findByText('Disponible')).toBeInTheDocument();
    expect(screen.getByText('DESTACADO')).toBeInTheDocument();
  });

  it('las medidas del cuarto salen en su ficha', async () => {
    pintar();

    expect(await screen.findByText('2 m x 3 m')).toBeInTheDocument();
    expect(screen.getByText('1er piso')).toBeInTheDocument();
    expect(screen.getByText('102')).toBeInTheDocument();
  });

  it('las reglas llegan separadas por comas y se listan una por una', async () => {
    pintar();

    expect(await screen.findByText('No se permiten mascotas')).toBeInTheDocument();
    expect(screen.getByText('Evitar ruidos fuertes')).toBeInTheDocument();
  });

  it('puntuar guarda la resena y actualiza la valoracion del cuarto', async () => {
    const guardar = vi
      .spyOn(roomService, 'guardarResena')
      .mockResolvedValue({ valoracion: 4.5, resena: { calificacion: 5 } });

    pintar();
    // el formulario esta plegado: primero hay que pedirlo
    await userEvent.click(await screen.findByRole('button', { name: 'Editar mi reseña' }));
    await userEvent.click(await screen.findByRole('radio', { name: 'Puntuar con 5 estrellas' }));
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar reseña' }));

    expect(guardar).toHaveBeenCalledWith(7, { calificacion: 5, comentario: '' });
    expect(await screen.findByText('Reseña guardada.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('4.5')).toBeInTheDocument());
  });

  it.each([null, 2, 3, 4])('el visitante o rol %s puede leer las reseñas sin formulario de escritura', async rol => {
    sesion.isAuthenticated = rol != null;
    sesion.user = rol == null ? null : { rol_id: rol };
    pintar();
    expect(await screen.findByText('Reseñas del cuarto')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Guardar reseña' })).not.toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('redirige un enlace antiguo al UUID y conserva el cuarto', async () => {
    pintar('/room/7');
    expect(await screen.findByRole('heading', {name: cuarto.nombre})).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('/room/cuarto-uuid-7');
    expect(roomService.fetchRoomPublico).toHaveBeenLastCalledWith('cuarto-uuid-7');
  });

  it('abre un cuarto similar sin redirigir al anterior', async () => {
    const otro = { ...cuarto, cuarto_id: 11, uuid: 'cuarto-11', nombre: 'Cuarto del parque' };
    roomService.fetchRooms.mockResolvedValueOnce({ cuartos: [otro] });
    roomService.fetchRoomPublico.mockResolvedValueOnce({ cuarto }).mockResolvedValueOnce({ cuarto: otro });
    pintar();
    await userEvent.click(await screen.findByText(otro.nombre));
    expect(await screen.findByRole('heading', { name: otro.nombre, level: 1 })).toBeInTheDocument();
    expect(screen.getByText('/room/cuarto-11')).toBeInTheDocument();
  });

  it('muestra los comentarios de ejemplo al visitante y pide sesión para publicar', async () => {
    sesion.isAuthenticated = false;
    sesion.user = null;
    roomService.fetchRoomPublico.mockResolvedValue({ cuarto: { ...cuarto, propiedad_id: 2 } });
    api.get.mockImplementation(async ruta => ({ items: ruta.includes('comentarios')
      ? [{ comentario_id: 1, autor: 'Luz', comentario: '[Demo] ¿Hay lavandería?' }] : [] }));
    pintar();
    expect(await screen.findByText('¿Hay lavandería?')).toBeInTheDocument();
    expect(screen.getByText('Ejemplo')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByPlaceholderText('Correo E-mail')).toBeInTheDocument();
  });

  it('compartir copia el enlace de la pagina', async () => {
    const escribir = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText: escribir } });

    pintar();
    await userEvent.click(await screen.findByRole('button', { name: /compartir/i }));

    expect(escribir).toHaveBeenCalledWith(window.location.origin + '/room/cuarto-uuid-7');
    expect(await screen.findByText('Enlace copiado')).toBeInTheDocument();
  });

  it('muestra el enlace canónico si el portapapeles rechaza la copia', async () => {
    const user = userEvent.setup();
    const escribir = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Bloqueado'));
    pintar('/room/7');
    await user.click(await screen.findByRole('button', { name: /compartir/i }));
    const url = window.location.origin + '/room/cuarto-uuid-7';
    expect(escribir).toHaveBeenCalledWith(url);
    expect(await screen.findByLabelText('Enlace público del cuarto')).toHaveValue(url);
    expect(screen.queryByText('Enlace copiado')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar enlace' }));
    expect(screen.queryByLabelText('Enlace público del cuarto')).not.toBeInTheDocument();
  });

  it('el boton de favoritos usa el contexto compartido', async () => {
    pintar();

    await userEvent.click(await screen.findByRole('button', { name: /añadir a favoritos/i }));

    expect(favoritos.alternar).toHaveBeenCalledWith(7);
  });

  it('sin coordenadas avisa en vez de dibujar un mapa vacio', async () => {
    pintar();

    expect(await screen.findByText('No se especificó ubicación')).toBeInTheDocument();
    expect(screen.queryByTestId('mapa')).not.toBeInTheDocument();
  });
  it('el estudiante solicita desde la ficha sin abrir el chat', async () => {
    sesion.user = { rol_id: 1 };
    pintar();

    const boton = await screen.findByRole('button', { name: /^reservar$/i });
    api.get.mockResolvedValue({ cobro: { tipo: 'ahorros', banco: 'Banco Demo', cuenta: '0000000000' }, tarifas: { reembolsable: '230.00', no_reembolsable: '207.00', moneda: 'PEN', dias_reembolso: 1 } });
    api.post.mockClear().mockResolvedValue({ conversacion: { conversacion_id: 9 }, reserva: { reserva_id: 12 } });
    expect(boton).toBeEnabled();
    await userEvent.click(boton);
    expect(escribir).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByText('WhatsApp')).toBeNull();
    expect(screen.queryByText('Correo')).toBeNull();
    expect(api.post).not.toHaveBeenCalled();
    await userEvent.click(await screen.findByRole('radio', { name: /No reembolsable/ }));
    await userEvent.click(screen.getByText('Siguiente'));
    fireEvent.change(screen.getByLabelText('Fecha de mudanza'), { target: { value: '2032-06-01' } });
    await userEvent.click(screen.getByText('Siguiente'));
    await userEvent.click(screen.getByLabelText('Transferencia bancaria'));
    expect(await screen.findByText('Banco Demo')).toBeInTheDocument();
    expect(screen.getByText('0000000000')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Siguiente'));
    await userEvent.click(screen.getByText('Enviar solicitud'));
    expect(await screen.findByText('Solicitud enviada')).toBeInTheDocument();
    expect(screen.getByText('Enviar comprobante')).toBeDisabled();
    expect(api.post).toHaveBeenLastCalledWith('/chat/conversaciones/9/reserva', {
      pago_directo: { metodo: 'transferencia', tarifa: 'no_reembolsable', mudanza: '2032-06-01', precio: '207.00', moneda: 'PEN', dias_reembolso: 1 }
    }, { auth: true });
    expect(escribir).not.toHaveBeenCalled();
  });

  it('conserva la solicitud básica sin tarifas configuradas', async () => {
    pintar();
    const boton = await screen.findByRole('button', { name: /^reservar$/i });
    api.get.mockResolvedValue({ tarifas: null });
    api.post.mockResolvedValue({ conversacion: { conversacion_id: 9 } });
    await userEvent.click(boton);
    await userEvent.click(await screen.findByText('Enviar solicitud'));
    expect(api.post).toHaveBeenLastCalledWith('/chat/conversaciones/9/reserva', {}, { auth: true });
  });

  it('a un propietario el boton se le ve, pero apagado', async () => {
    sesion.user = { rol_id: 2 };
    escribir.mockClear();
    pintar();

    const boton = await screen.findByRole('button', { name: /^reservar$/i });
    // esconderlo haria pensar que la pagina esta rota
    expect(boton).toBeInTheDocument();
    expect(boton).toBeDisabled();
    expect(screen.getByText('Solo los estudiantes pueden reservar.')).toBeInTheDocument();

    await userEvent.click(boton, { pointerEventsCheck: 0 });
    expect(escribir).not.toHaveBeenCalled();
    sesion.user = { rol_id: 1 };
  });
});
