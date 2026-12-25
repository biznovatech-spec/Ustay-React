import { createContext, useContext, useState } from 'react';
import { MAX_FOTO, TIPOS_FOTO } from '@/infrastructure/services/documento.service';
import { tp } from '@/i18n/panel';

export const Premium = createContext({ plan: null, activo: false });
export const usePremium = () => useContext(Premium);

// un envio a la vez, con su error al lado del boton
export const useEnvio = () => {
  const [ocupado, esperar] = useState(false);
  const [error, avisar] = useState('');
  const enviar = async (tarea) => {
    if (ocupado) return false;
    esperar(true);
    avisar('');
    try {
      await tarea();
      return true;
    } catch (e) {
      avisar(e.message || tp('No se pudo guardar. Inténtalo de nuevo.'));
      return false;
    } finally {
      esperar(false);
    }
  };
  return { ocupado, error, enviar };
};

export const revisarFoto = (foto) => {
  if (!TIPOS_FOTO.includes(foto.type) || foto.size > MAX_FOTO) throw new Error(tp('Sube una foto JPG, PNG o WebP de hasta 10 MB.'));
};

export const datosDe = (evento) => {
  evento.preventDefault();
  return Object.fromEntries([...new FormData(evento.currentTarget)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
};
