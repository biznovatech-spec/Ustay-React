import { invalidarCache } from '@/infrastructure/http';

// el listado de cuartos se guarda en memoria: toda escritura que lo afecte lo deja sin valor
export const CLAVE_CUARTOS = 'cuartos';

export const escribir = async (peticion, clave = CLAVE_CUARTOS) => {
  const resultado = await peticion;
  invalidarCache(clave);
  return resultado;
};
