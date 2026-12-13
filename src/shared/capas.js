// el orden en que se tapan las cosas, en un solo sitio
export const CAPAS = {
  // insignias y controles dentro de una tarjeta
  tarjeta: 'z-10',
  // la barra superior, que acompaña al desplazamiento
  cabecera: 'z-40',
  // ventanas y paneles que cubren la pagina
  modal: 'z-50',
  // los avisos van siempre delante, incluso de un modal abierto
  aviso: 'z-[60]',
};
