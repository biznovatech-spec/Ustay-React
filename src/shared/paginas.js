const rango = (desde, hasta) =>
  Array.from({ length: Math.max(hasta - desde + 1, 0) }, (_, i) => desde + i);

// que numeros se ven en el paginador: primera, ultima, las vecinas y puntos suspensivos
export const ventanaDePaginas = (pagina, total, vecinos = 1) => {
  if (total <= 0) return [];

  // con pocas paginas se muestran todas
  const maximo = 2 * vecinos + 5;
  if (total <= maximo) return rango(1, total);

  const inicio = Math.max(pagina - vecinos, 1);
  const fin = Math.min(pagina + vecinos, total);
  const huecoIzquierdo = inicio > 2;
  const huecoDerecho = fin < total - 1;

  if (!huecoIzquierdo && huecoDerecho) return [...rango(1, 2 * vecinos + 3), 'fin', total];
  if (huecoIzquierdo && !huecoDerecho) return [1, 'inicio', ...rango(total - (2 * vecinos + 2), total)];
  return [1, 'inicio', ...rango(inicio, fin), 'fin', total];
};

// el "1 - 9 de 175" que acompaña a la lista
export const rangoVisible = ({ pagina, porPagina, total }) => {
  if (!total) return { desde: 0, hasta: 0 };
  const desde = (pagina - 1) * porPagina + 1;
  return { desde, hasta: Math.min(pagina * porPagina, total) };
};
