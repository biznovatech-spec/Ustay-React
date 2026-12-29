// la universidad que se nombra junto a un cuarto: la que se esta filtrando, la que eligio
// el estudiante en su perfil o, si no hay ninguna de las dos cerca, la mas proxima
export const sedeQueImporta = (cerca, { sedeId, universidadId, preferida } = {}) => {
  if (!Array.isArray(cerca) || !cerca.length) return null;
  const es = (campo, valor) => valor && cerca.find((s) => String(s[campo]) === String(valor));
  return es('sede_id', sedeId) || es('universidad_id', universidadId) || es('sede_id', preferida) || cerca[0];
};
