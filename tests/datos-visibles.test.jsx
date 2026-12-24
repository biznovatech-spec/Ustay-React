import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { cambiarIdioma } from '@/i18n';
import { sedeQueImporta } from '@/shared/cerca';
import { haceCuanto, momentoCorto } from '@/shared/fechas';
import RoomCard from '@/presentation/components/room/RoomCard';
import RoomList from '@/presentation/components/room/RoomList';
import { Rating } from '@/presentation/components/common/Rating';
import { CasaVerificada, DatosPropietario, Guardados, ResumenResenas } from '@/presentation/components/room/room-detail/Confianza';
import * as roomService from '@/infrastructure/services/room.service';
import * as geoService from '@/infrastructure/services/geo.service';

const sesion = vi.hoisted(() => ({ user: null }));
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));
vi.mock('@/presentation/contexts/FavoritesContext', () => ({
  useFavorites: () => ({ esFavorito: () => false, alternar: vi.fn() }),
}));

const cerca = [
  { sede_id: 7, universidad_id: 3, sigla: 'PUCP', metros: 640 },
  { sede_id: 9, universidad_id: 4, sigla: 'UNMSM', metros: 1240 },
];
const cuarto = { cuarto_id: 1, nombre: 'Cuarto 1', tipo_cuarto: 'Simple', precio: '300', periodo: 'Mensual', valoracion: '4.2', resenas: 7, fotos: [], servicios: [], cerca };

afterEach(() => { cambiarIdioma('es'); sesion.user = null; });

describe('fechas que se leen de un vistazo', () => {
  const ahora = new Date('2026-12-24T20:00:00Z'); // 15:00 en Lima

  it('dice hace cuanto con una sola unidad', () => {
    const hace = (minutos) => haceCuanto(new Date(ahora - minutos * 60000), 'es-PE', +ahora);
    expect([0, 5, 125, 60 * 30, 60 * 24 * 20].map(hace)).toEqual(['ahora', 'hace 5 minutos', 'hace 2 horas', 'hace 1 día', 'hace 2 semanas']);
    expect(haceCuanto('no es fecha')).toBe('');
  });

  it('en una lista pone la hora si es de hoy en Peru y el dia si es de antes', () => {
    expect(momentoCorto('2026-12-24T15:42:00Z', 'es-PE', ahora)).toMatch(/10:42/);
    // en UTC ya es 24, en Lima todavia es 23
    expect(momentoCorto('2026-12-24T03:00:00Z', 'es-PE', ahora)).toMatch(/23 dic/);
    expect(momentoCorto('2025-11-02T15:00:00Z', 'es-PE', ahora)).toMatch(/2025/);
  });
});

describe('la universidad que se nombra', () => {
  it('manda el filtro, luego la del estudiante y si no la mas cercana', () => {
    expect(sedeQueImporta(cerca, { sedeId: '9', preferida: 7 }).sigla).toBe('UNMSM');
    expect(sedeQueImporta(cerca, { universidadId: '4', preferida: 7 }).sigla).toBe('UNMSM');
    expect(sedeQueImporta(cerca, { preferida: 9 }).sigla).toBe('UNMSM');
    expect(sedeQueImporta(cerca, { preferida: 99 }).sigla).toBe('PUCP');
    expect(sedeQueImporta([], { preferida: 9 })).toBeNull();
    expect(sedeQueImporta(undefined)).toBeNull();
  });

  it('el catálogo usa la sede que el estudiante guardó', async () => {
    sesion.user = { usuario_id: 4, rol_id: 1 };
    vi.spyOn(roomService, 'fetchRooms').mockResolvedValue({ cuartos: [cuarto], paginacion: { pagina: 1, porPagina: 24, total: 1, paginas: 1 } });
    vi.spyOn(roomService, 'fetchFiltrosCuarto').mockResolvedValue({ tipos: [], periodos: [], zonas: [], precios: {} });
    vi.spyOn(geoService, 'leerPreferencia').mockResolvedValue({ preferencia: { sede_id: 9 } });
    render(<RoomList />, { wrapper: MemoryRouter });
    expect(await screen.findByText('a 1.2 km de UNMSM')).toBeInTheDocument();
  });
});

describe('lo que da confianza', () => {
  it('la tarjeta dice en cuántas reseñas se apoya la nota', () => {
    const { rerender } = render(<RoomCard cuarto={cuarto} variante="explorar" />, { wrapper: MemoryRouter });
    expect(screen.getByText('7 reseñas')).toBeInTheDocument();
    expect(screen.getByText('a 640 m de PUCP')).toBeInTheDocument();
    rerender(<RoomCard cuarto={{ ...cuarto, resenas: 0, cerca: [] }} variante="explorar" />);
    expect(screen.queryByText('4.2')).not.toBeInTheDocument();
    expect(screen.queryByText(/ de PUCP/)).not.toBeInTheDocument();
  });

  it('una nota sin reseñas no se enseña', () => {
    const { container } = render(<Rating valor={4.5} total={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('reparte las reseñas por estrellas', () => {
    render(<ResumenResenas total={4} resumen={{ promedio: 4.5, estrellas: [3, 0, 1, 0, 0] }} />);
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(within(screen.getAllByRole('listitem')[0]).getByText('5 de 5: 3')).toBeInTheDocument();
  });

  it('redondea el tiempo de respuesta y calla cuando no lo sabe', () => {
    const { container, rerender } = render(<DatosPropietario partner={{ desde: 2026, respuesta_minutos: 110 }} />);
    expect(screen.getByText('En Viveaca desde 2026')).toBeInTheDocument();
    expect(screen.getByText('Suele responder en unas 2 horas')).toBeInTheDocument();
    rerender(<DatosPropietario partner={{ desde: 2026, respuesta_minutos: 4 }} />);
    expect(screen.getByText('Suele responder en menos de una hora')).toBeInTheDocument();
    rerender(<DatosPropietario partner={{ desde: 2026, respuesta_minutos: 3000 }} />);
    expect(screen.getByText('Suele tardar más de un día en responder')).toBeInTheDocument();
    rerender(<DatosPropietario partner={{ desde: 2026, respuesta_minutos: null }} />);
    expect(screen.queryByText(/responder/)).not.toBeInTheDocument();
    rerender(<DatosPropietario partner={{}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('se lee en el idioma elegido', () => {
    cambiarIdioma('en');
    render(<><CasaVerificada fecha="2026-11-12T15:00:00Z" /><Guardados total={5} /></>);
    expect(screen.getByText('House verified on November 12, 2026')).toBeInTheDocument();
    expect(screen.getByText('5 people saved this room')).toBeInTheDocument();
  });
});
