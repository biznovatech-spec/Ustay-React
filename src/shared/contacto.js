export function enlaceWhatsApp(telefono) {
  const original = String(telefono ?? '').trim();
  if (!/^\+?[\d ().-]+$/.test(original)) return null;
  const digitos = original.replace(/\D/g, '');
  const numero = original.startsWith('+') ? digitos : /^9\d{8}$/.test(digitos) ? '51' + digitos : digitos;
  return /^[1-9]\d{9,14}$/.test(numero) ? 'https://wa.me/' + numero : null;
}
