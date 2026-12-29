import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import OrdenPagoPrueba from '@/presentation/components/pagos/OrdenPagoPrueba';
import { consultarOrdenPrueba, generarOrdenPrueba } from '@/infrastructure/services/pago-prueba.service';

vi.mock('@/infrastructure/services/pago-prueba.service');

const orden = {
  orden_id: '1', version: 2, moneda: 'PEN', periodo: 'Mensual',
  alquiler: '700.00', deposito: '125.50', comision: '0.00',
  total: '825.50', importe_partner: '825.50',
};

beforeEach(() => vi.resetAllMocks());

describe('orden de pago de prueba', () => {
  it('el estudiante genera la orden y ve el desglose', async () => {
    consultarOrdenPrueba.mockResolvedValue({ orden: null, puede_generar: true, estado_reserva: 'Aceptada' });
    generarOrdenPrueba.mockResolvedValue({ orden });
    const usuario = userEvent.setup();
    render(<OrdenPagoPrueba reservaId={8} />);
    await usuario.click(screen.getByRole('button', { name: 'Ver orden de prueba' }));
    await usuario.click(await screen.findByRole('button', { name: 'Generar orden de prueba' }));
    expect(generarOrdenPrueba).toHaveBeenCalledWith(8);
    expect(await screen.findByText('Total simulado')).toBeVisible();
    expect(screen.getByText('Comisión de Viveaca')).toBeVisible();
    expect(screen.getByText('Depósito')).toBeVisible();
    expect(screen.getByText('Simulación sin cobro ni transferencia.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Generar orden de prueba' })).not.toBeInTheDocument();
  });

  it('el partner consulta la orden que generó el estudiante', async () => {
    consultarOrdenPrueba
      .mockResolvedValueOnce({ orden: null, puede_generar: false, estado_reserva: 'Aceptada' })
      .mockResolvedValueOnce({ orden, puede_generar: false, estado_reserva: 'Aceptada' });
    const usuario = userEvent.setup();
    render(<OrdenPagoPrueba reservaId={8} />);
    await usuario.click(screen.getByRole('button', { name: 'Ver orden de prueba' }));
    expect(await screen.findByText('Todavía no hay una orden de prueba.')).toBeVisible();
    await usuario.click(screen.getByRole('button', { name: 'Actualizar orden' }));
    const region = await screen.findByRole('region', { name: 'Orden de pago de prueba' });
    expect(await within(region).findByText('Importe simulado para el partner')).toBeVisible();
    expect(generarOrdenPrueba).not.toHaveBeenCalled();
  });
});
