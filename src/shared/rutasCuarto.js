export const rutaCuarto = ({ uuid, cuarto_id }) => '/room/' + encodeURIComponent(uuid || cuarto_id);
export const enlaceCuarto = cuarto => new URL(rutaCuarto(cuarto), window.location.origin).href;

// copiar al portapapeles falla sin permiso o fuera de https: ahi se devuelve el enlace para mostrarlo
export const copiarEnlaceCuarto = async (cuarto) => {
  const enlace = enlaceCuarto(cuarto);
  try {
    await navigator.clipboard.writeText(enlace);
    return { enlace, copiado: true };
  } catch {
    return { enlace, copiado: false };
  }
};
