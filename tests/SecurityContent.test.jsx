import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('@/infrastructure/services/verification.service', () => ({
  fetchVerificaciones: vi.fn(),
  fetchResumenVerificaciones: vi.fn(),
  solicitarVerificacion: vi.fn(),
  eliminarVerificacion: vi.fn(),
}));

import {
  eliminarVerificacion, fetchResumenVerificaciones, fetchVerificaciones, solicitarVerificacion,
} from '@/infrastructure/services/verification.service';
import SecurityContent from '@/presentation/partner/content/SecurityContent';

const consultas = [
  { verificacion_id: 1, nombre: 'Marco', apellido: 'Quispe Ramos', dni: '45123789', telefono: '987654321',
    cuarto_id: 1, nombre_cuarto: 'Cuarto amoblado', estado: 'sin_hallazgos', notas: 'Sin registros en la consulta.',
    fecha_solicitud: '2026-12-01T10:00:00Z', fecha_resultado: '2026-12-02T10:00:00Z' },
  { verificacion_id: 2, nombre: 'Hugo', apellido: 'Benites Salas', dni: '41556677', telefono: null,
    cuarto_id: null, nombre_cuarto: null, estado: 'con_hallazgos', notas: 'La consulta devolvio coincidencias.',
    fecha_solicitud: '2026-12-05T10:00:00Z', fecha_resultado: '2026-12-06T10:00:00Z' },
  { verificacion_id: 3, nombre: 'Ariana', apellido: 'Lopez Chavez', dni: '48221133', telefono: '976543210',
    cuarto_id: null, nombre_cuarto: null, estado: 'pendiente', notas: null,
    fecha_solicitud: '2026-12-13T10:00:00Z', fecha_resultado: null },
];

const paginacion = { pagina: 1, porPagina: 8, total: 3, totalPaginas: 1 };

beforeEach(() => {
  vi.clearAllMocks();
  fetchVerificaciones.mockResolvedValue({ verificaciones: consultas, paginacion });
  fetchResumenVerificaciones.mockResolvedValue({
    resumen: { total: 3, pendientes: 1, limpias: 1, con_hallazgos: 1 },
  });
});

describe('la consulta de antecedentes del inquilino', () => {
  it('lista las consultas con su estado en palabras', async () => {
    render(<SecurityContent />);

    expect(await screen.findByText('Marco Quispe Ramos')).toBeInTheDocument();

    // el estado se lee en la fila, no solo por su color
    const filas = screen.getAllByRole('row').slice(1);
    const estados = filas.map((fila) => fila.cells[5].textContent);
    expect(estados).toEqual(['Sin hallazgos', 'Con hallazgos', 'En revisión']);
  });

  it('cuenta cuantas hay de cada clase', async () => {
    render(<SecurityContent />);

    await screen.findByText('Marco Quispe Ramos');
    const cifras = document.querySelectorAll('.ims-verifica-contador strong');
    expect([...cifras].map((e) => e.textContent)).toEqual(['3', '1', '1', '1']);
  });

  it('no pide datos de nadie hasta que se abre el formulario', async () => {
    render(<SecurityContent />);
    await screen.findByText('Marco Quispe Ramos');

    expect(screen.queryByLabelText('DNI')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Nueva consulta/ }));

    expect(screen.getByLabelText('DNI')).toBeInTheDocument();
  });

  it('envia la consulta y vuelve a pedir la lista', async () => {
    solicitarVerificacion.mockResolvedValue({ verificacion_id: 9 });
    render(<SecurityContent />);
    await screen.findByText('Marco Quispe Ramos');

    await userEvent.click(screen.getByRole('button', { name: /Nueva consulta/ }));
    await userEvent.type(screen.getByLabelText('Nombre'), 'Carla');
    await userEvent.type(screen.getByLabelText('Apellidos'), 'Rojas Medina');
    await userEvent.type(screen.getByLabelText('DNI'), '46778899');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));

    await waitFor(() => expect(solicitarVerificacion).toHaveBeenCalledWith(
      expect.objectContaining({ nombre: 'Carla', apellido: 'Rojas Medina', dni: '46778899' })
    ));
    expect(fetchResumenVerificaciones.mock.calls.length).toBeGreaterThan(1);
  });

  it('ensena el motivo cuando el servidor rechaza la consulta', async () => {
    solicitarVerificacion.mockRejectedValue(new Error('El DNI debe tener ocho digitos'));
    render(<SecurityContent />);
    await screen.findByText('Marco Quispe Ramos');

    await userEvent.click(screen.getByRole('button', { name: /Nueva consulta/ }));
    await userEvent.type(screen.getByLabelText('Nombre'), 'Carla');
    await userEvent.type(screen.getByLabelText('Apellidos'), 'Rojas');
    await userEvent.type(screen.getByLabelText('DNI'), '46778899');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar consulta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('El DNI debe tener ocho digitos');
  });

  it('pregunta antes de borrar una consulta', async () => {
    render(<SecurityContent />);
    await screen.findByText('Marco Quispe Ramos');

    await userEvent.click(screen.getByLabelText('Eliminar la consulta de Marco'));

    expect(screen.getByText(/No se puede deshacer/)).toBeInTheDocument();
    expect(eliminarVerificacion).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(eliminarVerificacion).toHaveBeenCalledWith(1));
  });

  it('filtra por estado contra el servidor, no en el navegador', async () => {
    render(<SecurityContent />);
    await screen.findByText('Marco Quispe Ramos');

    await userEvent.click(screen.getByLabelText('Filtrar por estado'));
  await userEvent.click(screen.getByRole('option', { name: 'Con hallazgos' }));

    await waitFor(() => expect(fetchVerificaciones).toHaveBeenCalledWith(
      expect.objectContaining({ estado: 'con_hallazgos' })
    ));
  });

  it('avisa de que los datos son de otra persona', async () => {
    render(<SecurityContent />);
    await screen.findByText('Marco Quispe Ramos');

    expect(screen.getByText(/no los compartas/i)).toBeInTheDocument();
  });
});
