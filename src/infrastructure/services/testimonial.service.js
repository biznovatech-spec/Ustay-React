import { api, conCache } from '@/infrastructure/http';

// los testimonios cambian poco y salen en la portada: se guardan cinco minutos
export const fetchTestimonials = async () => {
  const datos = await conCache('testimonios', () => api.get('/testimonio'), 300000);
  return datos.testimonios || [];
};
