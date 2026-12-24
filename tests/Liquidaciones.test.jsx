import { MemoryRouter } from 'react-router-dom';
import { it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ComisionesDirectas from '@/presentation/components/pagos/ComisionesDirectas';
import { listarLiquidaciones, comprobanteMensual, resolverLiquidacion, pagarComisiones } from '@/infrastructure/services/pago-directo.service';

vi.mock('@/infrastructure/services/pago-directo.service');
const base = { partner_id:2, partner:'Lucía', mes:'2026-09', moneda:'PEN', total:'20.00',
  vence:'2026-10-10', estado:'vencida', cargos:[{ reserva:42, importe:'20.00', fecha:'2026-09-10T10:00:00Z',
    datos:{ inquilino:'Estudiante Demo',cuarto:'Estudio',alquiler:'400.00',bps:500 } }] };
const pendiente = { ...base, estado:'revision', pago_id:8, operacion:'QA1', enviado_en:'2026-10-01T15:00:00Z' };
const imagen = 'data:image/jpeg;base64,AA==';

it('el partner adjunta un comprobante por el total fijo del mes cerrado', async () => {
  const user = userEvent.setup();
  listarLiquidaciones.mockResolvedValueOnce({ meses:[base] }).mockResolvedValue({ meses:[pendiente] });
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ width:900, height:1200, close:vi.fn() }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ fillRect:vi.fn(), drawImage:vi.fn() });
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(imagen);
  try {
    render(<MemoryRouter><ComisionesDirectas /></MemoryRouter>);
    await user.click(screen.getByText('Consultar comisiones mensuales'));
    await user.click(await screen.findByText('Vencida', {selector:'span'}));
    expect(screen.getByText('Estudiante Demo')).toBeVisible();
    expect(screen.getByLabelText(/Importe abonado/)).toHaveAttribute('readonly');
    await user.type(screen.getByLabelText('Número de operación'),'QA1');
    await user.upload(screen.getByLabelText(/Captura JPG/),new File(['foto'],'pago.png',{type:'image/png'}));
    await user.click(screen.getByText('Enviar comprobante'));
    expect(pagarComisiones).toHaveBeenCalledWith({ mes:base.mes, moneda:'PEN', importe:'20.00', imagen, operacion:'QA1' });
    expect(await screen.findByText('En revisión',{selector:'span'})).toBeInTheDocument();
  } finally { vi.restoreAllMocks(); vi.unstubAllGlobals(); }
});

it.each([true,false])('administración revisa la imagen antes de decidir %s', async aprobar => {
  const user = userEvent.setup();
  listarLiquidaciones.mockResolvedValue({ meses:[pendiente] });
  comprobanteMensual.mockResolvedValue({ imagen });
  render(<MemoryRouter><ComisionesDirectas admin /></MemoryRouter>);
  await user.click(await screen.findByText('En revisión',{selector:'span'}));
  expect(screen.queryByText('Marcar como pagada')).toBeNull();
  await user.click(screen.getByText('Ver captura'));
  expect(comprobanteMensual).toHaveBeenCalledWith(true,8);
  if (aprobar) {
    await user.click(await screen.findByRole('checkbox'));
    await user.click(screen.getByText('Marcar como pagada'));
  } else {
    await user.type(await screen.findByLabelText('Motivo del rechazo'),'No coincide');
    await user.click(screen.getByText('Rechazar comprobante'));
  }
  await waitFor(()=>expect(resolverLiquidacion).toHaveBeenCalledWith(8,{ aprobar, motivo:aprobar?undefined:'No coincide' }));
});
