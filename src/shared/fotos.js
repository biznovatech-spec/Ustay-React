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
