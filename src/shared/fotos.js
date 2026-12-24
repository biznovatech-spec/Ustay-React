import ROOM from '@/presentation/assets/img/room.webp';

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

const ANCHOS = [480, 960, 1600];
// las versiones de una foto para que el navegador elija la que le alcanza. Cloudinary las prepara
// solo; las de ejemplo ya estan en dos tamaños. De cualquier otra solo hay una
export const variantes = (url) => {
  const nube = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/.exec(url ?? '');
  if (nube) return ANCHOS.map((ancho) => `${nube[1]}f_auto,q_auto,c_limit,w_${ancho}/${nube[2]} ${ancho}w`).join(', ');
  const muestra = /^\/home\/(\w+\.webp)$/.exec(url ?? '');
  return muestra && !/^(owner-|partner|desk)/.test(muestra[1]) ? `/home/480/${muestra[1]} 480w, ${url} 760w` : undefined;
};

const muestras = ['single', 'twin', 'owner', 'flat', 'bedroom', 'shared', 'studio'];
export const muestraDe = (id, indice = 0) => muestras[((Number(id) || 0) + indice) % muestras.length];
export const esMuestra = url => url?.startsWith('https://picsum.photos/seed/ustay-');
export const fotoPublica = (url, id, indice = 0) =>
  esMuestra(url) ? '/home/' + muestraDe(id, indice) + '.webp' : url || ROOM;
