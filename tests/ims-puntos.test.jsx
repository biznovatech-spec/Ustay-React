import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HistoryModal from '@/presentation/partner/components/HistoryModal';
import PointsHeader from '@/presentation/partner/components/PointsHeader';

vi.mock('@/infrastructure/services/puntos.service', () => ({ fetchPlanesPromocion: vi.fn() }));

const saldo = { puntos: 1130, cargando: false, error: false, ultimaRecarga: '2026-11-04T10:00:00.000Z', recargar: vi.fn() };

const RECARGAS = {
  recargas: [{ recarga_id: 1, monto_soles: '50.00', puntos_obtenidos: 100, fecha_recarga: '2026-10-08T15:00:00.000Z' }],
  paginacion: { pagina: 1, porPagina: 8, total: 1, totalPaginas: 1 },
};
const PROMOCIONES = {
  historial: [{ promocion_id: 9, nombre_plan: 'Plan Semana', puntos_utilizados: 50, fecha_inicio: '2026-11-01', fecha_fin: '2026-11-08' }],
  paginacion: { pagina: 1, porPagina: 8, total: 1, totalPaginas: 1 },
};

describe('el historial de movimientos', () => {
  it('marca con signo lo que entra y lo que sale', async () => {
    const { unmount } = render(<HistoryModal consultar={() => Promise.resolve(RECARGAS)} recargas />);
    expect(await screen.findByText('+100 pts')).toBeInTheDocument();
    expect(screen.getByText('Depósito de S/ 50.00')).toBeInTheDocument();
    unmount();

    render(<HistoryModal consultar={() => Promise.resolve(PROMOCIONES)} />);
    expect(await screen.findByText('−50 pts')).toBeInTheDocument();
    expect(screen.getByText('Plan Semana')).toBeInTheDocument();
  });

  it('lo que espera confirmacion o se rechazo no aparece como abono', async () => {
    const recargas = ['Pendiente', 'Rechazada'].map((estado, i) => ({ ...RECARGAS.recargas[0], recarga_id: i + 2, estado }));
    render(<HistoryModal consultar={() => Promise.resolve({ ...RECARGAS, recargas })} recargas />);
    expect(await screen.findByText(/Por confirmar ·/)).toBeInTheDocument();
    expect(screen.getByText(/Rechazada ·/)).toBeInTheDocument();
    expect(screen.queryByText('+100 pts')).not.toBeInTheDocument();
  });

  it('un historial vacio lo dice con palabras, no con una lista en blanco', async () => {
    const vacio = { recargas: [], paginacion: { pagina: 1, porPagina: 8, total: 0, totalPaginas: 0 } };
    render(<HistoryModal consultar={() => Promise.resolve(vacio)} recargas />);

    expect(await screen.findByText(/Todavía no has depositado/)).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('deja reintentar cuando la consulta falla', async () => {
    const consultar = vi.fn()
      .mockRejectedValueOnce(new Error('sin red'))
      .mockResolvedValueOnce(RECARGAS);
    render(<HistoryModal consultar={consultar} recargas />);

    await userEvent.click(await screen.findByText('Reintentar'));
    expect(await screen.findByText('+100 pts')).toBeInTheDocument();
  });
});

describe('la cabecera de puntos', () => {
  beforeEach(() => vi.clearAllMocks());

  it('ensena el saldo y lleva a depositar y al historial', async () => {
    const abrir = vi.fn();
    render(<PointsHeader saldo={saldo} abrir={abrir} />);

    expect(screen.getByText('1,130')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Recargar puntos/ }));
    expect(abrir).toHaveBeenCalledWith('recargar');

    await userEvent.click(screen.getByRole('button', { name: /Ver historial/ }));
    expect(abrir).toHaveBeenCalledWith('recargas');
  });

  it('sin depositos todavia no inventa una fecha', () => {
    render(<PointsHeader saldo={{ ...saldo, ultimaRecarga: null }} abrir={vi.fn()} />);
    expect(screen.getByText(/Última recarga · —/)).toBeInTheDocument();
  });
});
