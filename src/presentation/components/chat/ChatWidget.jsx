import { useEffect, useRef, useState } from 'react';
import { FiMessageCircle, FiX, FiArrowLeft, FiSend, FiInbox } from 'react-icons/fi';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { Avatar } from '@/presentation/components/common/Avatar';
import { fotoPublica } from '@/shared/fotos';
import './chat.css';

const hora = (valor) =>
  new Date(valor).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima' });

const dia = (valor) =>
  new Date(valor).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', timeZone: 'America/Lima' });

function Lista({ conversaciones, verConversacion }) {
  if (!conversaciones.length) {
    return (
      <div className="chat-vacio">
        <FiInbox size={30} aria-hidden />
        <p>Todavía no has escrito a nadie. Entra a un cuarto y pulsa Contactar.</p>
      </div>
    );
  }

  return (
    <ul className="chat-lista">
      {conversaciones.map((c) => (
        <li key={c.conversacion_id}>
          <button type="button" className="chat-fila" onClick={() => verConversacion(c.conversacion_id)}>
            {c.portada
              ? <img src={fotoPublica(c.portada, c.cuarto_id)} alt="" loading="lazy" />
              : <Avatar nombre={c.otro_nombre || ''} apellido={c.otro_apellido || ''} foto={c.otro_foto} />}
            <span className="chat-fila-texto">
              <strong>{[c.otro_nombre, c.otro_apellido].filter(Boolean).join(' ')}</strong>
              <small>{c.cuarto_nombre || 'Cuarto ' + c.n_cuarto}</small>
              {c.ultimo_texto && <span>{c.ultimo_texto}</span>}
            </span>
            {c.sin_leer > 0 && <span className="chat-marca" aria-label={c.sin_leer + ' sin leer'}>{c.sin_leer}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Hilo({ mensajes, usuarioId }) {
  const fondo = useRef(null);
  useEffect(() => { fondo.current?.scrollIntoView({ block: 'end' }); }, [mensajes.length]);

  if (!mensajes.length) {
    return <div className="chat-vacio"><p>Escribe el primer mensaje: pregunta lo que necesites saber del cuarto.</p></div>;
  }

  let ultimoDia = '';
  return (
    <div className="chat-hilo">
      {mensajes.map((m) => {
        const suDia = dia(m.fecha_envio);
        const cambia = suDia !== ultimoDia;
        ultimoDia = suDia;
        return (
          <div key={m.mensaje_id} className="contents">
            {cambia && <p className="chat-dia">{suDia}</p>}
            <div className={'chat-globo ' + (m.autor_id === usuarioId ? 'chat-mio' : 'chat-suyo')}>
              {m.texto}
              <time dateTime={m.fecha_envio}>{hora(m.fecha_envio)}</time>
            </div>
          </div>
        );
      })}
      <span ref={fondo} />
    </div>
  );
}

export default function ChatWidget() {
  const { isAuthenticated, usuarioId } = useAuth();
  const { abierto, setAbierto, conversaciones, activa, mensajes, sinLeer, estado, error, preparando, cargandoHilo, verConversacion, enviar, volver } = useChat();
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!isAuthenticated) return null;

  const conversacion = conversaciones.find((c) => c.conversacion_id === activa);

  const mandar = async () => {
    const limpio = texto.trim();
    if (!limpio || enviando) return;
    setEnviando(true);
    try {
      await enviar(limpio);
      setTexto('');
    } finally {
      setEnviando(false);
    }
  };

  if (!abierto) {
    return (
      <button type="button" className="chat-burbuja" onClick={() => setAbierto(true)}>
        <FiMessageCircle size={20} aria-hidden />
        Mensajes
        {sinLeer > 0 && <span className="chat-marca">{sinLeer}</span>}
      </button>
    );
  }

  return (
    <section className="chat-panel" aria-label="Mensajes">
      <header className="chat-cabecera">
        {(activa || preparando) && (
          <button type="button" className="chat-icono" onClick={volver} aria-label="Volver a la lista">
            <FiArrowLeft size={18} />
          </button>
        )}
        <div className="chat-cabecera-texto">
          <h2>{conversacion ? [conversacion.otro_nombre, conversacion.otro_apellido].filter(Boolean).join(' ') : preparando ? 'Abriendo…' : 'Mensajes'}</h2>
          <small>
            {conversacion
              ? (conversacion.soy_dueno ? 'Interesado · ' : 'Propietario · ') + (conversacion.cuarto_nombre || 'Cuarto ' + conversacion.n_cuarto)
              : preparando
                ? 'Preparando la conversación'
                : conversaciones.length + (conversaciones.length === 1 ? ' conversación' : ' conversaciones')}
          </small>
        </div>
        <button type="button" className="chat-icono" onClick={() => setAbierto(false)} aria-label="Cerrar mensajes">
          <FiX size={18} />
        </button>
      </header>

      {estado === 'reconectando' && <p className="chat-aviso" role="status">Sin conexión. Reintentando…</p>}
      {error && <p className="chat-aviso" role="alert">{error}</p>}

      <div className="chat-cuerpo">
        {preparando || cargandoHilo
          ? <div className="chat-espera" role="status" aria-label="Abriendo la conversación"><span /><span /><span /></div>
          : activa
            ? <Hilo mensajes={mensajes} usuarioId={usuarioId} />
            : <Lista conversaciones={conversaciones} verConversacion={verConversacion} />}
      </div>

      {(activa || preparando) && (
        <form className="chat-pie" onSubmit={(e) => { e.preventDefault(); mandar(); }}>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); mandar(); } }}
            placeholder="Escribe tu mensaje"
            aria-label="Escribe tu mensaje"
            maxLength={1000}
            rows={1}
          />
          <button type="submit" className="chat-enviar" disabled={!texto.trim() || enviando} aria-label="Enviar">
            <FiSend size={18} />
          </button>
        </form>
      )}
    </section>
  );
}
