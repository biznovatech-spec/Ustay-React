import { useTranslation } from 'react-i18next';
import { FiMessageCircle } from 'react-icons/fi';
import { useChat } from '@/presentation/contexts/ChatContext';
import './chat.css';

// abre los mensajes desde la cabecera; al cerrarlos, el foco vuelve aqui
export default function BotonMensajes() {
  const { t } = useTranslation();
  const { abierto, setAbierto, sinLeer } = useChat();
  return (
    <button type="button" className="chat-boton" data-abre-mensajes aria-expanded={abierto}
      aria-label={sinLeer > 0 ? `${t('chat.mensajes')}: ${t('chat.sinLeer', { total: sinLeer })}` : t('chat.mensajes')}
      onClick={() => setAbierto(!abierto)}>
      <FiMessageCircle size={20} aria-hidden />
      {sinLeer > 0 && <span className="chat-marca" aria-hidden>{sinLeer}</span>}
    </button>
  );
}
