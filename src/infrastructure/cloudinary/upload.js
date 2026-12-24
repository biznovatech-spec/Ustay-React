const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'djasvvxs9';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'cgfucclq';

const MAX_BYTES = 10 * 1024 ** 2;

// fotos publicas de propiedades, cuartos y perfil; los documentos van por documento.service
export const subirImagen = async (archivo) => {
  if (!archivo?.type?.startsWith('image/') || archivo.type === 'image/svg+xml') throw new Error('Elige una foto JPG, PNG o WebP.');
  if (archivo.size > MAX_BYTES) throw new Error('La foto pesa más de 10 MB. Elige una más liviana.');

  const datos = new FormData();
  datos.append('file', archivo);
  datos.append('upload_preset', UPLOAD_PRESET);

  const respuesta = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: datos,
  }).catch(() => {
    throw new Error('No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo.');
  });

  if (!respuesta.ok) throw new Error('No se pudo subir la foto. Inténtalo de nuevo.');
  const { secure_url } = await respuesta.json();
  return secure_url;
};

// sube varias en orden y devuelve solo las que salieron bien
export const subirImagenes = async (archivos = []) => {
  const urls = [];
  for (const archivo of archivos) {
    urls.push(await subirImagen(archivo));
  }
  return urls;
};
