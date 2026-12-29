import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EncuentraPage from '@/presentation/pages/EncuentraPage';
import SolicitudPage from '@/presentation/pages/SolicitudPage';
import { api } from '@/infrastructure/http';
import { cambiarIdioma } from '@/i18n';
import { diaCompleto, distancia, importe, limitesDeMudanza } from '@/shared/busqueda';

const sesion = { user: { rol_id: 1 }, isAuthenticated: true };
vi.mock('@/presentation/contexts/AuthContext', () => ({ useAuth: () => sesion }));
vi.mock('@/presentation/components/ModalLogin', () => ({ default: ({ isOpen }) => (isOpen ? <p>modal de acceso</p> : null) }));
const chat = { escribirSobreCuarto: vi.fn().mockResolvedValue(), preparando: false };
vi.mock('@/presentation/contexts/ChatContext', () => ({ useChat: () => chat }));

const solicitud = {
  solicitud_id: 7, sede_id: 3, sede: 'Sede San Miguel', universidad_id: 2, universidad: 'Universidad de Prueba', sigla: 'UDP',
  tipo_cuarto: 'Simple', radio_metros: 1000, presupuesto: 850.5, moneda: 'PEN', fecha_mudanza: '2027-03-01', nota: null,
  estado: 'Abierta', ofertas: 1,
};
const oferta = {
  oferta_id: 11, solicitud_id: 7, cuarto_id: 40, uuid: 'uuid-40', cuarto_nombre: 'Cuarto con balcón', precio: '700.00', moneda: 'PEN',
  periodo: 'Mensual', metros: 420, mensaje: 'Queda a una cuadra', tipo_cuarto: 'Simple', zona: 'San Miguel', foto: null,
  disponible: true, motivo: null, publicado: { precio: '700.00', moneda: 'PEN', periodo: 'Mensual' }, precio_cambio: false,
  conversacion_id: null, partner_nombre: 'Lucia', partner_apellido: 'Ramos', partner_foto: null,
};
const una = { pagina: 1, porPagina: 10, total: 1, totalPaginas: 1 };
const ninguna = { ...una, total: 0, totalPaginas: 0 };

// cada prueba decide que contesta el servidor en cada ruta
let respuestas;
const servidor = () => vi.spyOn(api, 'get').mockImplementation(async (ruta) => {
  const clave = Object.keys(respuestas).sort((a, b) => b.length - a.length).find((r) => ruta.startsWith(r));
  if (!clave) throw new Error(`sin respuesta para ${ruta}`);
  const valor = respuestas[clave];
  if (valor instanceof Error) throw valor;
  return typeof valor === 'function' ? valor() : valor;
});

const pintar = (ruta = '/encuentra-por-mi') => render(
  <MemoryRouter initialEntries={[ruta]}>
    <Routes>
      <Route path="/encuentra-por-mi" element={<EncuentraPage />} />
      <Route path="/encuentra-por-mi/:id" element={<SolicitudPage />} />
      <Route path="/IMS/encuentra" element={<p>panel del partner</p>} />
    </Routes>
  </MemoryRouter>
);

beforeEach(() => {
  Object.assign(sesion, { user: { rol_id: 1 }, isAuthenticated: true });
  chat.escribirSobreCuarto.mockClear();
  respuestas = {
    '/cuarto/filtros': { tipos: ['Simple', 'Suite'] },
    '/geo/preferencia': { preferencia: null },
    '/geo/': { universidades: [{ universidad_id: 2, nombre: 'Universidad de Prueba', sigla: 'UDP', sedes: [{ sede_id: 3, nombre: 'Sede San Miguel' }] }] },
    '/encuentra/solicitudes?': { solicitudes: [solicitud], paginacion: una },
    '/encuentra/solicitudes/7': { solicitud },
    '/encuentra/solicitudes/7/ofertas': { ofertas: [oferta], paginacion: una },
  };
  servidor();
});
afterEach(() => cambiarIdioma('es'));

const llenar = async () => {
  await screen.findByRole('option', { name: 'Universidad de Prueba' });
  await userEvent.selectOptions(screen.getByLabelText('Universidad'), '2');
  await userEvent.selectOptions(screen.getByLabelText('Sede'), '3');
  await userEvent.selectOptions(screen.getByLabelText('Tipo de cuarto'), 'Simple');
  await userEvent.type(screen.getByLabelText('Presupuesto máximo'), '850.50');
  const fecha = screen.getByLabelText('Fecha estimada de mudanza');
  await userEvent.type(fecha, limitesDeMudanza().hasta);
  return fecha.value;
};

describe('Encuentra por mí: quién entra', () => {
  it('sin sesión explica la función y ofrece entrar', async () => {
    Object.assign(sesion, { user: null, isAuthenticated: false });
    pintar();
    expect(screen.getByRole('heading', { level: 1, name: 'Encuentra por mí' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    expect(screen.getByText('modal de acceso')).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
  });

  it('al partner lo lleva a su panel y al inspector no le ofrece publicar', () => {
    sesion.user = { rol_id: 2 };
    const { unmount } = pintar();
    expect(screen.getByRole('link', { name: 'Ver solicitudes compatibles' })).toHaveAttribute('href', '/IMS/encuentra');
    unmount();
    sesion.user = { rol_id: 4 };
    pintar();
    expect(screen.getByText('Solo las cuentas de estudiante publican solicitudes.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Ver solicitudes compatibles' })).not.toBeInTheDocument();
  });
});

describe('Encuentra por mí: publicar', () => {
  beforeEach(() => { respuestas['/encuentra/solicitudes?'] = { solicitudes: [], paginacion: ninguna }; });

  it('avisa junto a cada campo que falta, lleva el foco al primero y no envía', async () => {
    const enviar = vi.spyOn(api, 'post');
    pintar();
    await userEvent.click(await screen.findByRole('button', { name: 'Publicar solicitud' }));
    expect(screen.getByText('Elige la universidad y su sede.')).toBeInTheDocument();
    expect(screen.getByLabelText('Tipo de cuarto')).toHaveAccessibleDescription('Elige el tipo de cuarto.');
    expect(screen.getByLabelText('Presupuesto máximo')).toBeInvalid();
    expect(screen.getByLabelText('Fecha estimada de mudanza')).toBeInvalid();
    expect(screen.getByLabelText('Universidad')).toHaveFocus();
    expect(enviar).not.toHaveBeenCalled();
  });

  it('el catálogo de sedes es el completo, no el de sedes con cuartos', async () => {
    pintar();
    // El selector se monta antes de terminar la consulta de sedes.
    await screen.findByRole('option', { name: 'Universidad de Prueba' });
    const pedidas = api.get.mock.calls.map(([ruta]) => ruta).filter((r) => r.startsWith('/geo/universidades'));
    expect(new Set(pedidas)).toEqual(new Set(['/geo/universidades']));
  });

  it('envía una sola vez aunque se pulse dos y abre la solicitud', async () => {
    let terminar;
    const enviar = vi.spyOn(api, 'post').mockReturnValue(new Promise((listo) => { terminar = listo; }));
    pintar();
    const fecha = await llenar();
    await userEvent.selectOptions(screen.getByLabelText('Moneda'), 'USD');
    await userEvent.type(screen.getByLabelText('Nota para los propietarios (opcional)'), '  Con ventana  ');
    await userEvent.click(screen.getByRole('button', { name: 'Publicar solicitud' }));
    const boton = screen.getByRole('button', { name: 'Publicando…' });
    expect(boton).toBeDisabled();
    await userEvent.click(boton);
    expect(enviar).toHaveBeenCalledOnce();
    expect(enviar).toHaveBeenCalledWith('/encuentra/solicitudes', {
      universidad_id: 2, sede_id: 3, radio_metros: 1000, presupuesto: '850.50', moneda: 'USD',
      fecha_mudanza: fecha, tipo_cuarto: 'Simple', nota: 'Con ventana',
    }, { auth: true });
    respuestas['/encuentra/solicitudes/7'] = { solicitud: { ...solicitud, ofertas: 0 } };
    terminar({ solicitud });
    expect(await screen.findByText(/Tu solicitud ya está publicada/)).toBeInTheDocument();
  });

  it('si el servidor la rechaza, conserva lo escrito y deja reintentar', async () => {
    vi.spyOn(api, 'post').mockRejectedValue(new Error('Quita del texto de la nota los teléfonos, correos, documentos o claves'));
    pintar();
    await llenar();
    await userEvent.click(screen.getByRole('button', { name: 'Publicar solicitud' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Quita del texto de la nota');
    expect(screen.getByLabelText('Presupuesto máximo')).toHaveValue('850.50');
    expect(screen.getByRole('button', { name: 'Publicar solicitud' })).toBeEnabled();
  });

  it('con una sola sede, elegir la universidad ya la deja elegida', async () => {
    pintar();
    await screen.findByRole('option', { name: 'Universidad de Prueba' });
    await userEvent.selectOptions(screen.getByLabelText('Universidad'), '2');
    expect(screen.getByLabelText('Sede')).toHaveValue('3');
  });

  it('si solo falta la sede, el aviso y el foco van a la sede y no a la universidad', async () => {
    respuestas['/geo/'].universidades[0].sedes.push({ sede_id: 4, nombre: 'Sede Norte' });
    const post = vi.spyOn(api, 'post');
    pintar();
    await screen.findByRole('option', { name: 'Universidad de Prueba' });
    await userEvent.selectOptions(screen.getByLabelText('Universidad'), '2');
    expect(screen.getByLabelText('Sede')).toHaveValue('');
    await userEvent.click(screen.getByRole('button', { name: 'Publicar solicitud' }));
    expect(screen.getByText('Elige la sede.')).toBeInTheDocument();
    expect(screen.queryByText('Elige la universidad y su sede.')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Sede')).toHaveFocus();
    expect(post).not.toHaveBeenCalled();
    await userEvent.selectOptions(screen.getByLabelText('Sede'), '4');
    expect(screen.queryByText('Elige la sede.')).not.toBeInTheDocument();
  });

  it('la universidad guardada en la cuenta sale elegida', async () => {
    respuestas['/geo/preferencia'] = { preferencia: { sede_id: 3 } };
    pintar();
    await waitFor(() => expect(screen.getByLabelText('Sede')).toHaveValue('3'));
  });
});

describe('Encuentra por mí: consultar', () => {
  it('lista las solicitudes y ofrece publicar otra', async () => {
    pintar();
    const enlace = await screen.findByRole('link', { name: /Cuarto simple cerca de Sede San Miguel \(UDP\)/ });
    expect(enlace).toHaveAttribute('href', '/encuentra-por-mi/7');
    expect(enlace).toHaveTextContent('Hasta S/ 850.50 · a 1 km como máximo · mudanza el 1 de marzo de 2027');
    expect(enlace).toHaveTextContent('1 oferta');
    await userEvent.click(screen.getByRole('button', { name: 'Publicar otra solicitud' }));
    expect(screen.getByRole('heading', { name: '¿Qué cuarto buscas?' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('heading', { name: '¿Qué cuarto buscas?' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Publicar otra solicitud' })).toHaveFocus();
  });

  it('un fallo al cargar no parece una lista vacía', async () => {
    respuestas['/encuentra/solicitudes?'] = new Error('caido');
    pintar();
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar tus solicitudes.');
    expect(screen.queryByRole('button', { name: 'Publicar solicitud' })).not.toBeInTheDocument();
    respuestas['/encuentra/solicitudes?'] = { solicitudes: [solicitud], paginacion: una };
    await userEvent.click(screen.getByRole('button', { name: 'Volver a intentar' }));
    expect(await screen.findByRole('link', { name: /Cuarto simple/ })).toBeInTheDocument();
  });

  it('una solicitud ajena o inexistente se dice sin ofrecer reintento', async () => {
    respuestas['/encuentra/solicitudes/7'] = Object.assign(new Error('Solicitud no encontrada'), { status: 404 });
    pintar('/encuentra-por-mi/7');
    expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos esta solicitud en tu cuenta.');
    expect(screen.queryByRole('button', { name: 'Volver a intentar' })).not.toBeInTheDocument();
  });

  it('la oferta trae cuarto, partner, precio, distancia y mensaje, y aclara que no reserva', async () => {
    pintar('/encuentra-por-mi/7');
    const tarjeta = await screen.findByRole('article');
    expect(tarjeta).toHaveTextContent('S/ 700 / Mensual');
    expect(tarjeta).toHaveTextContent('a 420 m de Sede San Miguel en línea recta');
    expect(tarjeta).toHaveTextContent('Lucia Ramos');
    expect(tarjeta).toHaveTextContent('Queda a una cuadra');
    expect(within(tarjeta).getByRole('link', { name: 'Ver el cuarto' })).toHaveAttribute('href', expect.stringContaining('uuid-40'));
    expect(screen.getByText(/abrir el chat no reserva el cuarto/)).toBeInTheDocument();
    await userEvent.click(within(tarjeta).getByRole('button', { name: 'Conversar sobre este cuarto' }));
    expect(chat.escribirSobreCuarto).toHaveBeenCalledWith(40, 11);
  });

  it('si el precio cambió, muestra el ofrecido y el de hoy', async () => {
    respuestas['/encuentra/solicitudes/7/ofertas'] = {
      ofertas: [{ ...oferta, precio_cambio: true, publicado: { precio: '780.00', moneda: 'PEN', periodo: 'Mensual' } }], paginacion: una,
    };
    pintar('/encuentra-por-mi/7');
    const tarjeta = await screen.findByRole('article');
    expect(tarjeta).toHaveTextContent('S/ 700 / Mensual');
    expect(tarjeta).toHaveTextContent('Ahora se publica a S/ 780 / Mensual');
  });

  it.each([
    ['reservado', 'el cuarto está reservado'], ['desactivado', 'dejó de publicarlo'],
    ['sin_verificar', 'no está verificada'], ['eliminado', 'eliminó el cuarto'],
  ])('una oferta %s sigue en el historial con su motivo y sin acción de reserva', async (motivo, texto) => {
    respuestas['/encuentra/solicitudes/7/ofertas'] = {
      ofertas: [{ ...oferta, disponible: false, motivo, uuid: undefined, publicado: null }], paginacion: una,
    };
    pintar('/encuentra-por-mi/7');
    const tarjeta = await screen.findByRole('article');
    const boton = within(tarjeta).getByRole('button', { name: 'Conversar sobre este cuarto' });
    expect(boton).toBeDisabled();
    expect(boton).toHaveAccessibleDescription(expect.stringContaining(texto));
    expect(within(tarjeta).queryByRole('link', { name: 'Ver el cuarto' })).not.toBeInTheDocument();
  });

  it('con un hilo ya abierto, el cuarto no disponible deja leer la conversación', async () => {
    respuestas['/encuentra/solicitudes/7/ofertas'] = {
      ofertas: [{ ...oferta, disponible: false, motivo: 'reservado_por_ti', conversacion_id: 5 }], paginacion: una,
    };
    pintar('/encuentra-por-mi/7');
    await userEvent.click(await screen.findByRole('button', { name: 'Ver la conversación' }));
    expect(chat.escribirSobreCuarto).toHaveBeenCalledWith(40, 11);
  });

  it('cerrar pide confirmación, conserva las ofertas y quita la acción', async () => {
    const enviar = vi.spyOn(api, 'post').mockResolvedValue({ solicitud: { ...solicitud, estado: 'Cerrada' } });
    pintar('/encuentra-por-mi/7');
    await userEvent.click(await screen.findByRole('button', { name: 'Cerrar solicitud' }));
    expect(enviar).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Sí, cerrarla' }));
    expect(enviar).toHaveBeenCalledWith('/encuentra/solicitudes/7/cerrar', {}, { auth: true });
    expect(await screen.findByText('Cerrada')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Cerrar solicitud' })).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toBeInTheDocument();
  });

  it('en portugués no queda texto en español', async () => {
    cambiarIdioma('pt');
    pintar('/encuentra-por-mi/7');
    expect(await screen.findByRole('heading', { level: 1, name: 'Quarto individual perto de Sede San Miguel (UDP)' })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Conversar sobre este quarto' })).toBeInTheDocument();
    expect(document.querySelector('main')).toHaveTextContent('1 de março de 2027');
  });
});

describe('las medidas que se muestran', () => {
  it('la fecha no se corre un día y los importes solo llevan céntimos cuando los hay', () => {
    expect(diaCompleto('2027-03-01', 'es-PE')).toBe('1 de marzo de 2027');
    expect(importe('1200.00', 'USD')).toMatch(/1,200$/);
    expect(importe('850.5', 'PEN')).toMatch(/850\.50$/);
    expect([distancia(500), distancia(1000), distancia(1240)]).toEqual(['500 m', '1 km', '1.2 km']);
  });

  it('los límites de mudanza usan el día de Lima', () => {
    expect(limitesDeMudanza(new Date('2026-12-25T03:00:00Z'))).toEqual({ desde: '2026-12-24', hasta: '2028-12-24' });
  });
});
