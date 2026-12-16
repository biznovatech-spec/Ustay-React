import ROOM from '@/presentation/assets/img/room.png';

// la foto llega como objeto, como cadena o no llega
export const primeraFoto = (cuarto) => {
  const foto = cuarto?.fotos?.[0];
  if (!foto) return ROOM;
  return typeof foto === 'string' ? foto : foto.url_imagen || foto.foto || ROOM;
};

// la segunda foto, que la tarjeta muestra como adelanto; sin ella no se dibuja nada
export const segundaFoto = (cuarto) => {
  const foto = cuarto?.fotos?.[1];
  if (!foto) return null;
  return typeof foto === 'string' ? foto : foto.url_imagen || foto.foto || null;
};

export { ROOM as FOTO_POR_DEFECTO };

const muestras = ['single', 'twin', 'owner', 'flat', 'bedroom', 'shared', 'studio'];
export const muestraDe = (id, indice = 0) => muestras[((Number(id) || 0) + indice) % muestras.length];
export const esMuestra = url => url?.startsWith('https://picsum.photos/seed/ustay-');
export const fotoPublica = (url, id, indice = 0) =>
  esMuestra(url) ? '/home/' + muestraDe(id, indice) + '.webp' : url || ROOM;
