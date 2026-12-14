export const rutaCuarto = ({ uuid, cuarto_id }) => '/room/' + encodeURIComponent(uuid || cuarto_id);
export const enlaceCuarto = cuarto => new URL(rutaCuarto(cuarto), window.location.origin).href;
