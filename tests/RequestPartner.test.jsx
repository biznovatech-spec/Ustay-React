import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RequestPartner, { Solicitud } from '@/presentation/components/profile/RequestPartner';
import * as servicio from '@/infrastructure/services/partner.service';
import * as archivos from '@/infrastructure/cloudinary/upload';

async function adjuntarDni() {
  const subir = vi.spyOn(archivos, 'subirImagen').mockImplementation(async foto => 'https://example.org/' + foto.name);
  await userEvent.upload(screen.getByLabelText('Parte delantera'), new File(['a'], 'a.jpg', { type: 'image/jpeg' }));
  await userEvent.upload(screen.getByLabelText('Parte trasera'), new File(['b'], 'b.jpg', { type: 'image/jpeg' }));
  return subir;
}

const conEstado = (estado) =>
  vi.spyOn(servicio, 'fetchMiSolicitud').mockResolvedValue(estado);

const PENDIENTE = {
  solicitud_id: 1,
  estado: 'Pendiente',
  fecha_solicitud: '2026-12-10T10:00:00.000Z',
  motivo: null,
};

describe('RequestPartner', () => {
  it('mientras carga muestra el esqueleto', () => {
    conEstado({ ya_es_partner: false, solicitud: null });
    render(<RequestPartner />);
    expect(screen.getByLabelText('Cargando perfil')).toBeInTheDocument();
  });

  it('sin solicitud previa muestra el formulario', async () => {
    conEstado({ ya_es_partner: false, solicitud: null });
    render(<RequestPartner />);

    expect(await screen.findByPlaceholderText('12345678')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enviar solicitud' })).toBeInTheDocument();
  });

  it('con una solicitud pendiente no deja enviar otra', async () => {
    conEstado({ ya_es_partner: false, solicitud: PENDIENTE });
    render(<RequestPartner />);

    expect(await screen.findByText('Tu solicitud está en revisión')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enviar solicitud' })).not.toBeInTheDocument();
  });

  it('tras un rechazo muestra el motivo y deja reenviar', async () => {
    conEstado({
      ya_es_partner: false,
      solicitud: { ...PENDIENTE, estado: 'Rechazada', motivo: 'Fotos ilegibles' },
    });
    render(<RequestPartner />);

    expect(await screen.findByText('Tu solicitud fue rechazada')).toBeInTheDocument();
    expect(screen.getByText(/Fotos ilegibles/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Enviar solicitud' })).toBeInTheDocument();
  });

  it('a quien ya es partner le dice que entre al panel', async () => {
    conEstado({ ya_es_partner: true, solicitud: PENDIENTE });
    render(<RequestPartner />);

    expect(await screen.findByText('Ya eres partner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enviar solicitud' })).not.toBeInTheDocument();
  });

  it('envia la solicitud con lo que se escribio', async () => {
    conEstado({ ya_es_partner: false, solicitud: null });
    const crear = vi.spyOn(servicio, 'crearSolicitudPartner').mockResolvedValue({});

    render(<RequestPartner />);
    await userEvent.type(await screen.findByPlaceholderText('12345678'), '47382910');
    await userEvent.type(screen.getByPlaceholderText('999 888 777'), '987654321');
    await userEvent.type(
      screen.getByPlaceholderText('Av. Siempre Viva 123, Lince'),
      'Jr. Union 100'
    );
    const subir = await adjuntarDni();
    expect(subir).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

    await waitFor(() =>
      expect(crear).toHaveBeenCalledWith({
        n_dni: '47382910',
        telefono: '987654321',
        direccion: 'Jr. Union 100',
        dni_frontal: 'https://example.org/a.jpg',
        dni_trasero: 'https://example.org/b.jpg',
      })
    );
  });

  it('el invitado conserva el borrador durante el acceso y confirma antes de subir las fotos', async () => {
    const abrir = vi.fn();
    const crear = vi.spyOn(servicio, 'crearSolicitudPartner').mockResolvedValue({});
    const consulta = { datos: { ya_es_partner: false, solicitud: null }, setDatos: vi.fn() };
    const vista = render(<Solicitud consulta={{}} invitado abrirAcceso={abrir} />);
    await userEvent.type(screen.getByPlaceholderText('12345678'), '47382910');
    await userEvent.type(screen.getByPlaceholderText('999 888 777'), '987654321');
    await userEvent.type(screen.getByPlaceholderText('Av. Siempre Viva 123, Lince'), 'Jr. Union 100');
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(abrir).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/ambas caras/);
    const subir = await adjuntarDni();
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(abrir).toHaveBeenCalledOnce();
    vista.rerender(<Solicitud consulta={{}} validando />);
    vista.rerender(<Solicitud consulta={consulta} registrado />);
    expect(screen.getByDisplayValue('47382910')).toBeInTheDocument();
    expect(subir).not.toHaveBeenCalled();
    expect(crear).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
    await waitFor(() => expect(crear).toHaveBeenCalledOnce());
    expect(subir).toHaveBeenCalledTimes(2);
    expect(consulta.setDatos).toHaveBeenCalledWith({ ya_es_partner: false, solicitud: { estado: 'Pendiente' } });
  });

  it('el rechazo del servidor se muestra al usuario', async () => {
    conEstado({ ya_es_partner: false, solicitud: null });
    vi.spyOn(servicio, 'crearSolicitudPartner').mockRejectedValue(
      new Error('Faltan las fotos del DNI')
    );

    render(<RequestPartner />);
    await userEvent.type(await screen.findByPlaceholderText('12345678'), '47382910');
    await userEvent.type(screen.getByPlaceholderText('999 888 777'), '987654321');
    await userEvent.type(
      screen.getByPlaceholderText('Av. Siempre Viva 123, Lince'),
      'Jr. Union 100'
    );
    await adjuntarDni();
    await userEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
    expect(await screen.findByText('Faltan las fotos del DNI')).toBeInTheDocument();
  });
});
