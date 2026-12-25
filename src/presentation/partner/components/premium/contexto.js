import { createContext, useContext, useState } from 'react';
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

export const datosDe = (evento) => {
  evento.preventDefault();
  return Object.fromEntries([...new FormData(evento.currentTarget)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
};
