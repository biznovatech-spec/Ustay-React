import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PartnerRequests from '@/presentation/components/profile/PartnerRequests';
import * as servicio from '@/infrastructure/services/partner.service';

const SOLICITUD = {
  solicitud_id: 1,
  usuario_id: 5,
  nombre: 'Diego',
  apellido_pa: 'Soto',
  apellido_ma: 'Luna',
  correo_electronico: 'diego@ustay.pe',
  foto: null,
  n_dni: '47382910',
  telefono: '987654321',
  direccion: 'Av. Brasil 1230',
  dni_frontal: 'frontal.jpg',
  dni_trasero: 'trasero.jpg',
  estado: 'Pendiente',
  motivo: null,
  fecha_solicitud: '2026-12-10T10:00:00.000Z',
};

const PAGINACION = { pagina: 1, porPagina: 6, total: 1, totalPaginas: 1 };

const conSolicitudes = (solicitudes, paginacion = PAGINACION) =>
  vi.spyOn(servicio, 'fetchSolicitudes').mockResolvedValue({ solicitudes, paginacion });

describe('PartnerRequests', () => {
  it('pide solo las pendientes al entrar', async () => {
    const pedir = conSolicitudes([SOLICITUD]);
    render(<PartnerRequests />);

    await waitFor(() =>
      expect(pedir).toHaveBeenCalledWith({ estado: 'Pendiente', pagina: 1, porPagina: 6 })
    );
  });

  it('muestra los datos de cada solicitud', async () => {
    conSolicitudes([SOLICITUD]);
    render(<PartnerRequests />);

    expect(await screen.findByText('Diego Soto Luna')).toBeInTheDocument();
    expect(screen.getByText('47382910')).toBeInTheDocument();
    expect(screen.getByText('Av. Brasil 1230')).toBeInTheDocument();
  });

  it('sin foto de perfil usa las iniciales', async () => {
    conSolicitudes([SOLICITUD]);
    render(<PartnerRequests />);

    expect(await screen.findByText('DS')).toBeInTheDocument();
  });

  it('cambiar de estado vuelve a pedir la lista', async () => {
    const pedir = conSolicitudes([SOLICITUD]);
    render(<PartnerRequests />);
    await screen.findByText('Diego Soto Luna');

    await userEvent.click(screen.getByRole('button', { name: 'Aprobada' }));

    await waitFor(() =>
      expect(pedir).toHaveBeenLastCalledWith({ estado: 'Aprobada', pagina: 1, porPagina: 6 })
    );
  });

  it('aprobar manda la decision al servidor', async () => {
    conSolicitudes([SOLICITUD]);
    const responder = vi.spyOn(servicio, 'responderSolicitud').mockResolvedValue({});

    render(<PartnerRequests />);
    await screen.findByText('Diego Soto Luna');
    await userEvent.click(screen.getByRole('button', { name: 'Aprobar' }));

    expect(responder).toHaveBeenCalledWith(1, 'Aprobada', '');
  });

  it('rechazar sin motivo no llama al servidor', async () => {
    conSolicitudes([SOLICITUD]);
    const responder = vi.spyOn(servicio, 'responderSolicitud').mockResolvedValue({});

    render(<PartnerRequests />);
    await screen.findByText('Diego Soto Luna');
    await userEvent.click(screen.getByRole('button', { name: 'Rechazar' }));

    expect(responder).not.toHaveBeenCalled();
    expect(await screen.findByText('Escribe el motivo del rechazo')).toBeInTheDocument();
  });

  it('rechazar con motivo si lo manda', async () => {
    conSolicitudes([SOLICITUD]);
    const responder = vi.spyOn(servicio, 'responderSolicitud').mockResolvedValue({});

    render(<PartnerRequests />);
    await screen.findByText('Diego Soto Luna');
    await userEvent.type(
      screen.getByPlaceholderText(/Motivo/),
      'Las fotos no se leen'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Rechazar' }));

    expect(responder).toHaveBeenCalledWith(1, 'Rechazada', 'Las fotos no se leen');
  });

  it('una solicitud ya respondida no se puede volver a responder', async () => {
    conSolicitudes([{ ...SOLICITUD, estado: 'Aprobada' }]);
    render(<PartnerRequests />);

    await screen.findByText('Diego Soto Luna');
    expect(screen.queryByRole('button', { name: 'Aprobar' })).not.toBeInTheDocument();
  });

  it('sin resultados lo dice en vez de quedarse en blanco', async () => {
    conSolicitudes([], { ...PAGINACION, total: 0 });
    render(<PartnerRequests />);

    expect(await screen.findByText(/No hay solicitudes en este estado/)).toBeInTheDocument();
  });
});
