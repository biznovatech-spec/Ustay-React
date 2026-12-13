import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NotificationsProfile from '@/presentation/components/profile/NotificationsProfile';
import * as servicio from '@/infrastructure/services/user.service';

const PREFERENCIAS = {
  usuario_id: 5,
  novedades: true,
  favoritos: false,
  promociones: true,
  resumen: false,
};

describe('NotificationsProfile', () => {
  beforeEach(() => {
    vi.spyOn(servicio, 'fetchNotificaciones').mockResolvedValue({ preferencias: PREFERENCIAS });
  });

  it('mientras carga muestra el esqueleto, no el vacio', () => {
    render(<NotificationsProfile />);
    expect(screen.getByLabelText('Cargando ajustes')).toBeInTheDocument();
  });

  it('pinta cada aviso con su estado', async () => {
    render(<NotificationsProfile />);

    const interruptores = await screen.findAllByRole('checkbox');
    expect(interruptores).toHaveLength(4);
    expect(interruptores[0]).toBeChecked();
    expect(interruptores[1]).not.toBeChecked();
  });

  it('cada cambio se guarda solo', async () => {
    const guardar = vi
      .spyOn(servicio, 'updateNotificaciones')
      .mockResolvedValue({ preferencias: { ...PREFERENCIAS, resumen: true } });

    render(<NotificationsProfile />);
    const interruptores = await screen.findAllByRole('checkbox');
    await userEvent.click(interruptores[3]);

    expect(guardar).toHaveBeenCalledWith({ resumen: true });
    await waitFor(() => expect(interruptores[3]).toBeChecked());
  });

  it('si el guardado falla el interruptor vuelve a su sitio', async () => {
    vi.spyOn(servicio, 'updateNotificaciones').mockRejectedValue(new Error('sin conexión'));

    render(<NotificationsProfile />);
    const interruptores = await screen.findAllByRole('checkbox');
    await userEvent.click(interruptores[0]);

    await waitFor(() => expect(interruptores[0]).toBeChecked());
    expect(await screen.findByText('sin conexión')).toBeInTheDocument();
  });

  it('avisa cuando no se pueden cargar las preferencias', async () => {
    servicio.fetchNotificaciones.mockRejectedValue(new Error('error'));

    render(<NotificationsProfile />);

    expect(await screen.findByText(/No se pudieron cargar/)).toBeInTheDocument();
  });
});
