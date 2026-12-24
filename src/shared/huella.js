// la huella identifica el texto legal exacto que muestra la pagina: si cambia una letra, cambia ella
export const huellaDe = async (pagina) => {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(pagina)));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

// los datos que el texto todavia deja entre llaves
export const sinConfirmar = (pagina) => [...new Set(JSON.stringify(pagina).match(/\{\{[^}]+\}\}/g) ?? [])];
