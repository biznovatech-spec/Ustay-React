import { useId } from 'react';

// Los iconos propios de VIVeACA: linea en el color del texto y un detalle con el degradado de la marca.
// Para acciones comunes (cerrar, buscar, editar) se usa react-icons/fi.
// Sobre un fondo naranja, --icono-detalle cambia el color del detalle.
const icono = dibujo => function IconoMarca({ size = '1em', ...resto }) {
  const id = 'marca' + useId().replace(/\W/g, '');
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden={resto['aria-label'] ? undefined : true}
      role={resto['aria-label'] ? 'img' : undefined} focusable="false" {...resto}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2=".6">
          <stop stopColor="var(--naranja)" /><stop offset=".58" stopColor="var(--ambar)" /><stop offset="1" stopColor="var(--miel)" />
        </linearGradient>
      </defs>
      {dibujo({ style: { fill: `var(--icono-detalle, url(#${id}))`, stroke: 'none' } })}
    </svg>
  );
};

// tipos de cuarto
export const IconoTodos = icono(d => <>
  <rect {...d} x="13.5" y="13.5" width="7" height="7" rx="1.8" />
  <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.8" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.8" />
</>);
export const IconoCuarto = icono(d => <>
  <rect {...d} x="5" y="9.5" width="5" height="3.6" rx="1.2" />
  <path d="M3 18.5V6M3 15.5h18M21 18.5v-4.2a3.3 3.3 0 0 0-3.3-3.3H12v4.5" />
</>);
export const IconoCompartido = icono(d => <>
  <rect {...d} x="4.6" y="6.4" width="4.3" height="3.2" rx="1" /><rect {...d} x="15.1" y="6.4" width="4.3" height="3.2" rx="1" />
  <rect x="2.8" y="4.5" width="7.9" height="15" rx="2" /><rect x="13.3" y="4.5" width="7.9" height="15" rx="2" /><path d="M2.8 12h7.9M13.3 12h7.9" />
</>);
export const IconoSuite = icono(d => <>
  <rect {...d} x="6.6" y="8.6" width="4.6" height="3.4" rx="1.1" /><rect {...d} x="12.8" y="8.6" width="4.6" height="3.4" rx="1.1" />
  <path d="M3 19v-4.5A2.5 2.5 0 0 1 5.5 12h13a2.5 2.5 0 0 1 2.5 2.5V19M3 16.5h18M4.8 12V7a2 2 0 0 1 2-2h10.4a2 2 0 0 1 2 2v5" />
</>);
export const IconoMinidepa = icono(d => <>
  <rect {...d} x="13.2" y="13" width="4" height="7" rx=".6" />
  <path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h13V9.5" /><rect x="7.6" y="13" width="3.4" height="3.4" rx=".5" />
</>);
export const IconoCasa = icono(d => <>
  <path {...d} d="M9.7 20v-5.2a1 1 0 0 1 1-1h2.6a1 1 0 0 1 1 1V20z" />
  <path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h13V9.5" />
</>);

// lo que ofrece la plataforma
export const IconoUniversidad = icono(d => <>
  <path {...d} d="M12 4.5 22 9l-10 4.5L2 9z" />
  <path d="M6 11.2v4.6c3.2 2.7 8.8 2.7 12 0v-4.6M21.5 9.5v5.8" />
</>);
export const IconoCamino = icono(d => <>
  <circle {...d} cx="18" cy="5.5" r="3" />
  <circle cx="5" cy="19" r="2" /><path d="M7 19h7.5a3.5 3.5 0 0 0 0-7H9.5a3.25 3.25 0 0 1 0-6.5H15" />
</>);
export const IconoVerificada = icono(d => <>
  <circle {...d} cx="17" cy="17" r="4.8" />
  <path d="M3.5 11 12 4l8.5 7M5.5 9.5V20H11" /><path stroke="var(--icono-marca, #1d1a17)" d="m14.9 17.1 1.5 1.5 2.8-3" />
</>);
export const IconoEncuentra = icono(d => <>
  <path {...d} d="m6.3 10.6 4.2-3.7 4.2 3.7v3.7H6.3z" />
  <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" />
</>);
export const IconoDueno = icono(d => <>
  <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z" />
  <circle {...d} cx="8.5" cy="10" r="1.3" /><circle {...d} cx="12" cy="10" r="1.3" /><circle {...d} cx="15.5" cy="10" r="1.3" />
</>);
export const IconoAcuerdo = icono(d => <>
  <circle {...d} cx="16.8" cy="17.2" r="4.4" />
  <path d="M19.5 10V7.5l-4-4h-9A1.5 1.5 0 0 0 5 5v14a1.5 1.5 0 0 0 1.5 1.5h3.8M15 3.5v4h4.5M8.5 9.5h3.5M8.5 13h3" /><path stroke="var(--icono-marca, #1d1a17)" d="m14.9 17.3 1.4 1.4 2.5-2.7" />
</>);
export const IconoMudanza = icono(d => <>
  <circle {...d} cx="7.5" cy="12" r="1.9" />
  <circle cx="7.5" cy="12" r="4.5" /><path d="M12 12h9.5M18 12v3.5M21.5 12v2.5" />
</>);
export const IconoComparar = icono(d => <>
  <rect {...d} x="5" y="6.8" width="3.6" height="3.6" rx=".9" /><rect {...d} x="15.4" y="6.8" width="3.6" height="3.6" rx=".9" />
  <rect x="3" y="4.5" width="7.6" height="15" rx="2" /><rect x="13.4" y="4.5" width="7.6" height="15" rx="2" /><path d="M5.2 13.5h3.2M5.2 16.3h2M15.6 13.5h3.2M15.6 16.3h2" />
</>);

// servicios del cuarto
export const IconoLuz = icono(d => <>
  <path {...d} d="M12.7 6.3 9.6 10.7h2.1l-.5 3.1 3.2-4.5h-2.2z" />
  <path d="M9.3 17.3h5.4M10.3 20.3h3.4M12 3.2a6.2 6.2 0 0 0-3.8 11.1c.7.6 1.1 1.3 1.1 2.2v.8h5.4v-.8c0-.9.4-1.6 1.1-2.2A6.2 6.2 0 0 0 12 3.2z" />
</>);
export const IconoAgua = icono(d => <>
  <path {...d} d="M8.4 14h7.2a3.6 3.6 0 0 1-7.2 0z" />
  <path d="M12 3.3c3.3 3.6 6.2 6.8 6.2 10.5a6.2 6.2 0 0 1-12.4 0c0-3.7 2.9-6.9 6.2-10.5z" />
</>);
export const IconoWifi = icono(d => <>
  <circle {...d} cx="12" cy="18.6" r="1.9" />
  <path d="M3 9.6a13 13 0 0 1 18 0M6 12.7a8.7 8.7 0 0 1 12 0M9 15.6a4.4 4.4 0 0 1 6 0" />
</>);
export const IconoSeguridad = icono(d => <>
  <circle {...d} cx="12" cy="15.2" r="2" />
  <rect x="4.8" y="10.4" width="14.4" height="9.8" rx="2.2" /><path d="M7.8 10.4V7.6a4.2 4.2 0 0 1 8.4 0v2.8" />
</>);
export const IconoCalefaccion = icono(d => <>
  <path {...d} d="M12 12.6c1.3 1.1 2.4 2.1 2.4 3.5a2.4 2.4 0 0 1-4.8 0c0-1.4 1.1-2.4 2.4-3.5z" />
  <path d="M12.3 3c.3 3.4 6 5.4 6 11a6.3 6.3 0 0 1-12.6 0c0-2.4 1.2-4 2.5-5.3.3 1.5 1 2.3 1.9 2.6-.4-3 .3-6.3 2.2-8.3z" />
</>);
export const IconoLimpieza = icono(d => <>
  <circle {...d} cx="18.4" cy="17.6" r="1.7" /><circle {...d} cx="14.6" cy="20.2" r="1.1" />
  <path d="M20.5 3.5 13.8 10.2M10.6 8.6l4.8 4.8c-.6 3.8-3 6-6.8 7.1L3.5 15.4c1.1-3.8 3.3-6.2 7.1-6.8zM6.2 18l2.2-2.4M8.8 11.2l4 4" />
</>);
export const IconoGaraje = icono(d => <>
  <circle {...d} cx="7.6" cy="16.6" r="2.2" /><circle {...d} cx="16.4" cy="16.6" r="2.2" />
  <path d="M4.4 16.6h-.9V12l1.8-4.7A2 2 0 0 1 7.2 6h9.6a2 2 0 0 1 1.9 1.3l1.8 4.7v4.6h-.9M10.8 16.6h2.4M3.5 11.8h17" />
</>);

export const ICONO_TIPO = {
  Simple: IconoCuarto, Compartido: IconoCompartido, Suite: IconoSuite, Minidepartamento: IconoMinidepa,
};
