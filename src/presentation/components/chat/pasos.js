// en que va una reserva y a quien le toca: el servidor dice el paso y aqui se sabe quien lo da y con que boton.
// un paso sin dueno (la visita, la mudanza) solo espera su dia
const PASOS = {
  responder: ['partner'],
  confirmar_cita: ['partner', 'pago'],
  registrar_efectivo: ['partner', 'pago'],
  enviar_comprobante: ['estudiante', 'pago'],
  corregir_comprobante: ['estudiante', 'pago'],
  revisar_comprobante: ['partner', 'pago'],
  proponer_condiciones: ['partner', 'contrato'],
  corregir_condiciones: ['partner', 'contrato'],
  responder_condiciones: ['estudiante', 'contrato'],
  elegir_metodo: ['estudiante', 'pago'],
  registrar_mudanza: ['partner', 'pago'],
  completar_pago: ['partner', 'pago'],
  devolver: ['partner', 'pago'],
};

export const leToca = (paso, soyPartner) => PASOS[paso]?.[0] === (soyPartner ? 'partner' : 'estudiante');
export const tocaAlguien = (paso) => paso in PASOS;

// el texto del boton que da el paso, si esta en esa parte de la tarjeta y le toca a quien mira
export const accionDe = (paso, parte, soyPartner) =>
  leToca(paso, soyPartner) && PASOS[paso][1] === parte ? 'chat.accion.' + paso : undefined;
