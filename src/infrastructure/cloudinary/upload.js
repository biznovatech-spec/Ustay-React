const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'djasvvxs9';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'cgfucclq';

// sube un archivo y devuelve su url publica
export const subirImagen = async (archivo) => {
  const datos = new FormData();
  datos.append('file', archivo);
  datos.append('upload_preset', UPLOAD_PRESET);

  const respuesta = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: datos,
  });

  if (!respuesta.ok) throw new Error('Error al subir la imagen');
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
