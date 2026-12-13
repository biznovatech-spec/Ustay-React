const entradas = new Map();

// evita repetir la misma consulta: devuelve lo guardado y comparte la peticion en vuelo
export const conCache = (clave, consulta, vidaMs = 60000) => {
  const guardada = entradas.get(clave);
  const ahora = Date.now();

  if (guardada && (guardada.pendiente || ahora - guardada.momento < vidaMs)) {
    return guardada.promesa;
  }

  const promesa = consulta()
    .then((datos) => {
      entradas.set(clave, { promesa: Promise.resolve(datos), momento: Date.now(), pendiente: false });
      return datos;
    })
    .catch((error) => {
      entradas.delete(clave);
      throw error;
    });

  entradas.set(clave, { promesa, momento: ahora, pendiente: true });
  return promesa;
};

// se llama despues de crear, editar o borrar para que la proxima lectura traiga lo nuevo
export const invalidarCache = (prefijo) => {
  if (!prefijo) return entradas.clear();
  [...entradas.keys()].filter((k) => k.startsWith(prefijo)).forEach((k) => entradas.delete(k));
};
