import { expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AdjuntarComprobante, RevisarComprobante } from '@/presentation/components/pagos/Comprobante';
import PagoDirecto from '@/presentation/components/pagos/PagoDirecto';
import { cambiarPagoDirecto, verPagoDirecto } from '@/infrastructure/services/pago-directo.service';
import { responderReserva } from '@/infrastructure/services/chat.service';

vi.mock('@/infrastructure/services/pago-directo.service');
vi.mock('@/infrastructure/services/chat.service');

const imagen = 'data:image/jpeg;base64,AA==';
const comprobante = { estado:'pendiente', id:37, importe:'50.00', operacion:'ABC123', imagen };
const pago = { comprobante, rol:'partner', estado_reserva:'Pendiente', moneda:'PEN',
  metodo:'yape', tarifa:'reembolsable', alquiler:'400.00' };

it('el estudiante envía una captura procesada con su abono y operación', async () => {
  const usuario = userEvent.setup();
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width:900, height:1200, close:vi.fn() }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ fillRect:vi.fn(), drawImage:vi.fn() });
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(imagen);
  try {
    cambiarPagoDirecto.mockResolvedValue({ pago });
    render(<AdjuntarComprobante reservaId={10} alquiler="400.00" moneda="PEN" />);
    const enviar = screen.getByText('Enviar comprobante');
    expect(enviar).toBeDisabled();
    await usuario.type(screen.getByLabelText(/Importe abonado/),'50');
    await usuario.type(screen.getByLabelText(/Número de operación/),'ABC123');
    await usuario.upload(screen.getByLabelText(/Captura JPG/),new File(['foto'],'abono.png',{ type:'image/png' }));
    await usuario.click(enviar);
    expect(await screen.findByText('Comprobante en revisión')).toBeInTheDocument();
    expect(cambiarPagoDirecto).toHaveBeenCalledWith(10,{ accion:'comprobante', importe:'50', operacion:'ABC123', imagen });
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});

it('el partner revisa la imagen y aprueba solo la versión que verificó', async () => {
  verPagoDirecto.mockResolvedValue({ pago });
  responderReserva.mockResolvedValue({ reserva:{ estado:'Aceptada' } });
  const usuario = userEvent.setup(), alCerrar = vi.fn();
  render(<PagoDirecto reservaId={10} alCerrar={alCerrar} />);
  await usuario.click(screen.getByText('Ver tarifa y pago directo'));
  await usuario.click(await screen.findByText('Ver captura'));
  expect(screen.getByRole('img')).toHaveAttribute('src',imagen);
  await usuario.click(screen.getByText('Aprobar y reservar'));
  expect(alCerrar).not.toHaveBeenCalled();
  await usuario.click(screen.getByRole('checkbox'));
  await usuario.click(screen.getByText('Aprobar y reservar'));
  await waitFor(() => expect(alCerrar).toHaveBeenCalledWith({ estado:'Aceptada' }));
  expect(responderReserva).toHaveBeenCalledWith(10,true,undefined,37);
});

it('exige un motivo de rechazo y permite al estudiante corregir el comprobante', async () => {
  const usuario = userEvent.setup(), rechazar = vi.fn();
  const { unmount } = render(<RevisarComprobante pago={pago} rechazar={rechazar} />);
  await usuario.click(screen.getByText('Rechazar comprobante'));
  expect(rechazar).not.toHaveBeenCalled();
  await usuario.type(screen.getByLabelText('Motivo del rechazo'),'No se lee');
  await usuario.click(screen.getByText('Rechazar comprobante'));
  expect(rechazar).toHaveBeenCalledWith({ id:37,motivo:'No se lee' });
  unmount();
  verPagoDirecto.mockResolvedValue({ pago:{ ...pago, rol:'estudiante',
    comprobante:{ ...comprobante, estado:'rechazado', motivo:'No se lee' } } });
  render(<PagoDirecto reservaId={10} />);
  await usuario.click(screen.getByText('Ver tarifa y pago directo'));
  expect(await screen.findByText(/No se lee/)).toBeInTheDocument();
  expect(screen.getByText('Enviar comprobante')).toBeDisabled();
  expect(screen.queryByText('Aprobar y reservar')).toBeNull();
});
