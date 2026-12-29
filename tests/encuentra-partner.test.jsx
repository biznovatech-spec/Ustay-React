import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EncuentraContent from '@/presentation/partner/content/EncuentraContent';
import OfrecerCuarto from '@/presentation/partner/components/encuentra/OfrecerCuarto';
import { api } from '@/infrastructure/http';

const solicitud = {
  solicitud_id: 7, sede: 'Sede San Miguel', sigla: 'UDP', universidad: 'Universidad de Prueba', tipo_cuarto: 'Simple',
  radio_metros: 1000, presupuesto: 850, moneda: 'PEN', fecha_mudanza: '2027-03-01', nota: 'Con ventana',
};
const cuartos = [
  { cuarto_id: 40, nombre: 'Cuarto con balcón', precio: '700.00', moneda: 'PEN', periodo: 'Mensual', direccion: 'Av. Prueba 1', metros: 420, oferta_id: null },
  { cuarto_id: 41, nombre: null, n_cuarto: 12, precio: '650.00', moneda: 'PEN', periodo: 'Mensual', direccion: 'Av. Prueba 1', metros: 420, oferta_id: 3 },
];
const una = { pagina: 1, porPagina: 10, total: 1, totalPaginas: 1 };

let respuestas;
beforeEach(() => {
  respuestas = {
    '/encuentra/compatibles?': { solicitudes: [{ ...solicitud, cuartos: 2, ofrecidos: 1, metros: 420 }], paginacion: una },
    '/encuentra/compatibles/7': { solicitud, cuartos },
    '/encuentra/ofertas': {
      ofertas: [{
        oferta_id: 3, cuarto_id: 41, cuarto_nombre: 'Cuarto 12', precio: '650.00', moneda: 'PEN', periodo: 'Mensual', metros: 420,
        mensaje: 'Hola', sede: 'Sede San Miguel', sigla: 'UDP', solicitud_estado: 'Cerrada', disponible: false, motivo: 'reservado', publicado: null,
      }],
      paginacion: una,
    },
  };
  vi.spyOn(api, 'get').mockImplementation(async (ruta) => {
    const valor = respuestas[Object.keys(respuestas).find((r) => ruta.startsWith(r))];
    if (valor instanceof Error) throw valor;
    return valor;
  });
});

const pintar = (ruta) => render(
  <MemoryRouter initialEntries={[ruta]}>
    <Routes>
      <Route path="/IMS/encuentra" element={<EncuentraContent />} />
      <Route path="/IMS/encuentra/:id" element={<OfrecerCuarto />} />
    </Routes>
  </MemoryRouter>
);

describe('Solicitudes compatibles', () => {
  it('muestra lo que pide el estudiante y cuántos cuartos encajan', async () => {
    pintar('/IMS/encuentra');
    const enlace = await screen.findByRole('link', { name: /Cuarto simple cerca de Sede San Miguel \(UDP\)/ });
    expect(enlace).toHaveAttribute('href', '/IMS/encuentra/7');
    expect(enlace).toHaveTextContent('Hasta S/ 850 · a 1 km como máximo · mudanza el 1 de marzo de 2027');
    expect(enlace).toHaveTextContent('2 cuartos tuyos encajan');
    expect(enlace).toHaveTextContent('1 oferta enviada');
  });

  it('distingue la lista vacía del fallo', async () => {
    respuestas['/encuentra/compatibles?'] = new Error('caido');
    pintar('/IMS/encuentra');
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar las solicitudes.');
    respuestas['/encuentra/compatibles?'] = { solicitudes: [], paginacion: { ...una, total: 0, totalPaginas: 0 } };
    await userEvent.click(screen.getByRole('button', { name: 'Volver a intentar' }));
    expect(await screen.findByText(/Ninguna solicitud abierta encaja/)).toBeInTheDocument();
  });

  it('las ofertas enviadas guardan el precio ofrecido y dicen por qué ya no están disponibles', async () => {
    pintar('/IMS/encuentra');
    await userEvent.click(screen.getByRole('button', { name: 'Ofertas enviadas' }));
    const fila = await screen.findByRole('listitem');
    expect(fila).toHaveTextContent('Ofrecido a S/ 650 / Mensual');
    expect(fila).toHaveTextContent('Cuarto reservado');
    expect(fila).toHaveTextContent('Solicitud cerrada');
    expect(screen.getByRole('button', { name: 'Ofertas enviadas' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Ofrecer un cuarto', () => {
  it('no deja repetir el ya ofrecido ni enviar sin elegir', async () => {
    const enviar = vi.spyOn(api, 'post');
    pintar('/IMS/encuentra/7');
    const [libre, ofrecido] = await screen.findAllByRole('radio');
    expect(libre).toBeEnabled();
    expect(ofrecido).toBeDisabled();
    expect(within(ofrecido.closest('label')).getByText('Ya ofrecido')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Enviar oferta' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Elige el cuarto que quieres ofrecer.');
    expect(enviar).not.toHaveBeenCalled();
  });

  it('envía una vez, confirma y vuelve a leer la solicitud', async () => {
    let terminar;
    const enviar = vi.spyOn(api, 'post').mockReturnValue(new Promise((listo) => { terminar = listo; }));
    pintar('/IMS/encuentra/7');
    await userEvent.click(await screen.findByRole('radio', { name: /Cuarto con balcón/ }));
    await userEvent.type(screen.getByLabelText(/Mensaje para el estudiante/), ' Hola ');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar oferta' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enviando…' }));
    expect(enviar).toHaveBeenCalledOnce();
    expect(enviar).toHaveBeenCalledWith('/encuentra/compatibles/7/ofertas', { cuarto_id: 40, mensaje: 'Hola' }, { auth: true });
    respuestas['/encuentra/compatibles/7'] = { solicitud, cuartos: cuartos.map((c) => ({ ...c, oferta_id: 9 })) };
    terminar({ oferta: {} });
    expect(await screen.findByRole('status')).toHaveTextContent('Ofreciste «Cuarto con balcón».');
    expect(screen.getByRole('status')).toHaveFocus();
    expect(await screen.findByText(/Ya ofreciste todos los cuartos/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enviar oferta' })).not.toBeInTheDocument();
  });

  it('un rechazo del servidor se dice junto al botón y conserva el mensaje', async () => {
    vi.spyOn(api, 'post').mockRejectedValue(new Error('La solicitud está cerrada y ya no recibe ofertas'));
    pintar('/IMS/encuentra/7');
    await userEvent.click(await screen.findByRole('radio', { name: /Cuarto con balcón/ }));
    await userEvent.type(screen.getByLabelText(/Mensaje para el estudiante/), 'Hola');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar oferta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('ya no recibe ofertas');
    expect(screen.getByLabelText(/Mensaje para el estudiante/)).toHaveValue('Hola');
    expect(screen.getByRole('button', { name: 'Enviar oferta' })).toBeEnabled();
  });

  it('si dejó de ser compatible lo dice sin ofrecer reintento', async () => {
    respuestas['/encuentra/compatibles/7'] = Object.assign(new Error('x'), { status: 404 });
    pintar('/IMS/encuentra/7');
    expect(await screen.findByRole('alert')).toHaveTextContent('ya no está disponible para tus cuartos');
    expect(screen.queryByRole('button', { name: 'Volver a intentar' })).not.toBeInTheDocument();
  });
});
