// la clave del titulo de cada pagina. El cuarto, la casa, el propietario y los textos legales no estan:
// ponen el suyo cuando saben su nombre
const TITULOS = [
  [/^\/(home)?$/, 'cabecera.titulo'],
  [/^\/room$/, 'cabecera.cuartos'],
  [/^\/room\/compare$/, 'comparar.titulo'],
  [/^\/favorite$/, 'cabecera.favoritos'],
  [/^\/encuentra-por-mi/, 'encuentra.titulo'],
  [/^\/ascendPartner$/, 'cabecera.propietarios'],
  [/^\/nosotros$/, 'cabecera.nosotros'],
  [/^\/help$/, 'cabecera.ayuda'],
  [/^\/profile/, 'cabecera.miPerfil'],
  [/^\/IMS/, 'cabecera.miPanel'],
];

export const tituloDe = (ruta) => {
  const limpia = ruta.length > 1 ? ruta.replace(/\/+$/, '') : ruta;
  return TITULOS.find(([forma]) => forma.test(limpia))?.[1];
};
