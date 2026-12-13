// los tres estados de una solicitud, pintados con la paleta de la pagina
export const ESTADO_SOLICITUD = {
  Pendiente: {
    chip: 'bg-primary/10 text-primary',
    panel: 'bg-primary/5 text-secondary border-primary/20',
  },
  Aprobada: {
    chip: 'bg-secondary/10 text-secondary',
    panel: 'bg-secondary/5 text-secondary border-secondary/20',
  },
  Rechazada: {
    chip: 'bg-gray-100 text-gray-600',
    panel: 'bg-gray-50 text-secondary border-gray-200',
  },
};

export const estiloDe = (estado) => ESTADO_SOLICITUD[estado] || ESTADO_SOLICITUD.Pendiente;
