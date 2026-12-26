import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { responderReserva } from '@/infrastructure/services/chat.service';
vi.mock('@/infrastructure/services/chat.service');
import TarifasReserva from '@/presentation/components/pagos/TarifasReserva';
import PagoDirecto from '@/presentation/components/pagos/PagoDirecto';
import { destinoPago, tarifasDirectas, verPagoDirecto, cambiarPagoDirecto } from '@/infrastructure/services/pago-directo.service';

vi.mock('@/infrastructure/services/pago-directo.service');

describe('reservas con pago directo', () => {
  it('envía la tarifa visible junto con la fecha de mudanza', async () => {
    destinoPago.mockResolvedValue({ cobro: { qr: 'data:image/png;base64,AA==', demo_qr: true } });
    tarifasDirectas.mockResolvedValue({ tarifas: {
      reembolsable: '800.00', no_reembolsable: '720.00', moneda: 'PEN', dias_reembolso: 2,
    } });
    const reservar = vi.fn();
    const usuario = userEvent.setup();
    render(<TarifasReserva cuartoId={7} reservar={reservar} />);
    await usuario.click(screen.getByRole('button', { name: 'Elegir tarifa' }));
    await usuario.click(await screen.findByRole('radio', { name: /No reembolsable/ }));
    await usuario.click(screen.getByLabelText('Yape'));
    expect(await screen.findByAltText('Código QR de Yape')).toHaveAttribute('src', 'data:image/png;base64,AA==');
    expect(screen.getByText(/No realices pagos/)).toBeInTheDocument();
    await usuario.type(screen.getByLabelText('Fecha de mudanza'), '2027-03-20');
    await usuario.click(screen.getByRole('button', { name: 'Reservar cuarto' }));
    expect(reservar).toHaveBeenCalledWith({
      metodo: 'yape', tarifa: 'no_reembolsable', precio: '720.00', moneda: 'PEN', dias_reembolso: 2, mudanza: '2027-03-20',
    });
  });

  it('solo reserva al confirmar un abono en la visita', async () => {
    const pago = { rol: 'partner', estado_reserva: 'Pendiente', metodo: 'efectivo',
      tarifa: 'reembolsable', moneda: 'PEN', alquiler: '500.00', cita_confirmada: true,
      cita_en: new Date(Date.now() - 60000).toISOString() };
    verPagoDirecto.mockResolvedValue({ pago });
    responderReserva.mockResolvedValue({ reserva: { estado: 'Aceptada' } });
    const alCerrar = vi.fn();
    const usuario = userEvent.setup();
    render(<PagoDirecto reservaId={10} alCerrar={alCerrar} />);
    await usuario.click(screen.getByRole('button', { name: 'Ver tarifa y pago directo' }));
    await usuario.type(await screen.findByLabelText('Alquiler recibido'), '50');
    expect(responderReserva).not.toHaveBeenCalled();
    await usuario.click(screen.getByText('Confirmar efectivo y reservar'));
    expect(responderReserva).toHaveBeenCalledWith(10, true, '50');
    expect(alCerrar).toHaveBeenCalledWith({ estado: 'Aceptada' });
  });

  it('el partner confirma el primer pago y la mudanza en una acción', async () => {
    const pago = {
      rol: 'partner', estado_reserva: 'Aceptada', version: 1, moneda: 'PEN',
      tarifa: 'reembolsable', metodo: 'transferencia', inicio: '2026-01-01',
      alquiler: '800.00', deposito: '200.00', alquiler_recibido: '100.00', deposito_recibido: '0.00',
    };
    verPagoDirecto.mockResolvedValue({ pago });
    cambiarPagoDirecto.mockResolvedValue({ pago: { ...pago, alquiler_recibido: '800.00', mudanza_en: '2026-01-01T15:00:00Z' } });
    const usuario = userEvent.setup();
    render(<PagoDirecto reservaId={8} alCerrar={vi.fn()} />);
    await usuario.click(screen.getByRole('button', { name: 'Ver tarifa y pago directo' }));
    const alquiler = await screen.findByLabelText('Alquiler recibido');
    await usuario.clear(alquiler);
    await usuario.type(alquiler, '800');
    await usuario.click(screen.getByLabelText('El estudiante ya se mudó'));
    await usuario.click(screen.getByRole('button', { name: 'Guardar recepción y mudanza' }));
    expect(cambiarPagoDirecto).toHaveBeenCalledWith(8, { accion: 'confirmar', alquiler: '800', deposito: '0.00', mudado: true });
    expect(await screen.findByText('Mudanza confirmada')).toBeVisible();
  });
});

it('muestra el plazo en hora peruana y oculta el cobro al vencer la visita', async () => {
  const pago = {
    rol:'partner', estado_reserva:'Pendiente', metodo:'efectivo', moneda:'PEN', tarifa:'reembolsable',
    alquiler:'400.00', cita_confirmada:true, cita_en:new Date(Date.now()-60000).toISOString(),
    vence_en:new Date(Date.now()+3600000).toISOString(),
  };
  verPagoDirecto.mockResolvedValueOnce({ pago }).mockResolvedValueOnce({ pago:{
    ...pago, estado_reserva:'Cancelada', vencida_en:new Date().toISOString(), vence_en:null,
  } });
  const usuario = userEvent.setup();
  render(<PagoDirecto reservaId={91} />);
  await usuario.click(screen.getByText('Ver tarifa y pago directo'));
  expect(await screen.findByText(/Plazo hasta.*Perú/)).toBeInTheDocument();
  expect(screen.getByText('Confirmar efectivo y reservar')).toBeEnabled();
  await usuario.click(screen.getByRole('button', { name:/Actualizar/ }));
  expect(await screen.findByText(/La solicitud venció/)).toBeInTheDocument();
  expect(screen.queryByText('Confirmar efectivo y reservar')).toBeNull();
});

it('una solicitud digital fuera de plazo no permite adjuntar otro comprobante', async () => {
  verPagoDirecto.mockResolvedValueOnce({ pago:{
    rol:'estudiante', estado_reserva:'Pendiente', metodo:'yape', moneda:'PEN', tarifa:'reembolsable',
    alquiler:'400.00', plazo_vencido:true,
  } });
  render(<PagoDirecto reservaId={92} />);
  await userEvent.click(screen.getByText('Ver tarifa y pago directo'));
  expect(await screen.findByText(/Solicitud vencida/)).toBeInTheDocument();
  expect(screen.queryByText('Enviar comprobante')).toBeNull();
});
