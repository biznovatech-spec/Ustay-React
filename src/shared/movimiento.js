// hay quien pide al sistema que las cosas no se muevan
export const prefiereQuieto = () =>
  !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
