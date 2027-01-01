import { afterEach, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/i18n';
import ResumenAdmin from '@/presentation/components/ResumenAdmin';
import { api } from '@/infrastructure/http';

afterEach(() => vi.restoreAllMocks());

const resumen = { cuentas: 50, usuarios: 29, partners: 16, inspectores: 3, administradores: 2, propiedades: 34,
  propiedades_verificadas: 26, cuartos: 170, cuartos_disponibles: 118, solicitudes_pendientes: 0, anuncios: 43, anuncios_activos: 29 };
const servidor = (bandejas) => vi.spyOn(api, 'get').mockImplementation(async (ruta) => {
  if (ruta.endsWith('/resumen')) return resumen;
  return bandejas(ruta);
});
const pintar = () => render(<MemoryRouter><ResumenAdmin /></MemoryRouter>);

const vacias = Object.fromEntries(['solicitudes', 'verificaciones', 'nombres', 'recargas', 'comisiones', 'reclamaciones', 'reportes', 'sedes']
  .map((clave) => [clave, { cantidad: 0, desde: null }]));

it('lleva a cada bandeja y dice cuánto espera la más antigua', async () => {
  const desde = new Date(Date.now() - 3.2 * 86400000).toISOString();
  servidor((ruta) => (ruta.includes('/pendientes')
    ? { ...vacias, recargas: { cantidad: 2, desde }, verificaciones: { cantidad: 1, desde: null }, nombres: { cantidad: 3, desde: null } } : {}));
  pintar();
  expect(await screen.findByRole('link', { name: /Recargas por confirmar.*hace 3 días.*2/ })).toHaveAttribute('href', '/IMS/admin/recargas');
  expect(screen.getByRole('link', { name: 'Propiedades por verificar 1' })).toHaveAttribute('href', '/IMS/admin/propiedades');
  expect(screen.getByRole('link', { name: 'Cambios de nombre por aprobar 3' })).toHaveAttribute('href', '/IMS/admin/nombres');
  expect(screen.queryByText('Todo está al día.')).not.toBeInTheDocument();
  expect(screen.getByRole('img', { name: '118 de 170 cuartos disponibles' })).toHaveTextContent('69%');
});

it('si no se puede consultar no dice que todo está al día', async () => {
  servidor((ruta) => {
    if (ruta.includes('/pendientes')) throw new Error('sin red');
    return {};
  });
  pintar();
  expect(await screen.findAllByText('No se pudo consultar')).toHaveLength(8);
  expect(screen.queryByText('Todo está al día.')).not.toBeInTheDocument();
});

it('muestra el recorrido y las sedes sin oferta de los últimos 30 días', async () => {
  servidor((ruta) => {
    if (ruta.includes('/recorrido')) return { cohorte: { etapas: [
      { etapa: 'vista', unicos: 40, porcentaje: 100 }, { etapa: 'mensaje', unicos: 10, porcentaje: 25 }] } };
    if (ruta.includes('/sedes')) return { sedes: [
      { sede_id: 1, sigla: 'UL', sede: 'Monterrico', cuartos_disponibles: 0, demanda: { sin_oferta: 12 } },
      { sede_id: 2, sigla: 'PUCP', sede: 'San Miguel', cuartos_disponibles: 5, demanda: { sin_oferta: 0 } }] };
    return vacias;
  });
  pintar();
  expect(await screen.findByText('25 %')).toBeInTheDocument();
  expect(await screen.findByText('Ningún cuarto disponible cerca')).toBeInTheDocument();
  expect(screen.queryByText(/San Miguel/)).not.toBeInTheDocument();
  expect(await screen.findByText('Todo está al día.')).toBeInTheDocument();
});

it('compara con el día más antiguo que haya y no inventa el resto', async () => {
  const hace = (n) => new Date(Date.now() - n * 86400000).toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
  const dias = [{ dia: hace(12), cuartos_disponibles: 109, cuentas: 52 }, { dia: hace(1), cuartos_disponibles: 115, cuentas: 50 }];
  servidor((ruta) => (ruta.includes('/historial') ? { dias } : { ...vacias, sedes: [] }));
  pintar();
  expect(await screen.findByText('9 más que hace 12 días')).toBeInTheDocument();
  expect(screen.getByText('2 menos que hace 12 días')).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Cuartos disponibles por día' }).querySelectorAll('tr')).toHaveLength(3);
});

it('el primer día avisa que el historial recién empieza', async () => {
  servidor((ruta) => (ruta.includes('/historial') ? { dias: [] } : { ...vacias, sedes: [] }));
  pintar();
  expect(await screen.findByText(/El historial empezó hoy/)).toBeInTheDocument();
});

it('sin fechas de visita lo dice en vez de mostrar ceros', async () => {
  servidor((ruta) => (ruta.includes('/recorrido') ? { cohorte: null } : { ...vacias, sedes: [] }));
  pintar();
  expect(await screen.findByText('Todavía no hay visitas registradas en los últimos 30 días.')).toBeInTheDocument();
  expect(await screen.findByText('Ninguna búsqueda de los últimos 30 días quedó sin oferta.')).toBeInTheDocument();
});
