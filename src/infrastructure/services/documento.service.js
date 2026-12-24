import { api } from '@/infrastructure/http';

const PREFIJO = 'documento:';

export const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_FOTO = 10 * 1024 ** 2;

// las fotos del DNI van a la API y no a la nube publica: solo las abre su dueño o administración
export const subirDocumento = async (archivo, tipo) => {
  const { documento } = await api.post('/documentos/' + tipo, archivo, { auth: true });
  return documento;
};

export const esPrivado = (valor) => String(valor ?? '').startsWith(PREFIJO);

export const abrirDocumento = (valor) =>
  api.get('/documentos/' + valor.slice(PREFIJO.length), { auth: true, como: 'blob' });
