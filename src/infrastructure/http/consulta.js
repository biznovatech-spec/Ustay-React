// arma el ?a=1&b=2 saltando lo que viene vacio, para que la clave de cache sea estable
export const consultaDe = (parametros = {}) => {
  const query = new URLSearchParams();

  Object.entries(parametros).forEach(([clave, valor]) => {
    const vacio =
      valor === undefined ||
      valor === null ||
      valor === '' ||
      (Array.isArray(valor) && valor.length === 0);
    if (!vacio) query.set(clave, Array.isArray(valor) ? valor.join(',') : valor);
  });

  const texto = query.toString();
  return texto ? `?${texto}` : '';
};
