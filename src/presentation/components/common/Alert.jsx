import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MdCheckCircle, MdClose, MdErrorOutline, MdWarningAmber } from 'react-icons/md';
import { CAPAS } from '@/shared/capas';

const SEGUNDOS = 4000;

const ESTILOS = {
  success: { fondo: 'bg-secondary', Icono: MdCheckCircle },
  warning: { fondo: 'bg-amber-500', Icono: MdWarningAmber },
  error: { fondo: 'bg-red-600', Icono: MdErrorOutline },
};

// aviso flotante: aparece bajo la cabecera, por delante de todo, y se va solo
const Alert = ({ message, onClose, type = 'success' }) => {
  const { t } = useTranslation();
  useEffect(() => {
    const temporizador = setTimeout(onClose, SEGUNDOS);
    return () => clearTimeout(temporizador);
  }, [onClose]);

  const { fondo, Icono } = ESTILOS[type] || ESTILOS.success;

  return (
    <div
      // un error interrumpe la lectura; un acierto espera su turno
      role={type === 'error' ? "alert" : "status"}
      aria-live={type === 'error' ? "assertive" : "polite"}
      className={`fixed right-4 top-24 flex max-w-sm items-start gap-3 rounded-lg ${fondo} ${CAPAS.aviso} px-4 py-3 text-white shadow-xl`}
    >
      <Icono className="mt-0.5 shrink-0 text-lg" />
      <span className="text-sm leading-snug">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label={t('comun.cerrarAviso')}
        className="-mr-1 shrink-0 rounded p-0.5 text-white/80 hover:bg-white/15 hover:text-white"
      >
        <MdClose />
      </button>
    </div>
  );
};

export default Alert;
