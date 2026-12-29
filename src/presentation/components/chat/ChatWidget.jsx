import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiX, FiArrowLeft, FiSend, FiInbox } from 'react-icons/fi';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { Avatar } from '@/presentation/components/common/Avatar';
import { regionActiva } from '@/i18n';
import { traducirError } from '@/shared/errores';
import { momentoCorto } from '@/shared/fechas';
import { fotoPublica } from '@/shared/fotos';
import BorradorContrato from './BorradorContrato';
import TarifasReserva from '@/presentation/components/pagos/TarifasReserva';
import PagoDirecto from '@/presentation/components/pagos/PagoDirecto';
import AcuerdoConfirmado from './AcuerdoConfirmado';
import { ROLES } from '@/shared/roles';
import { accionDe, leToca, tocaAlguien } from './pasos';
import './chat.css';

const hora = (valor) =>
  new Date(valor).toLocaleTimeString(regionActiva(), { hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima' });

const dia = (valor) =>
  new Date(valor).toLocaleDateString(regionActiva(), { day: 'numeric', month: 'long', timeZone: 'America/Lima' });

function Lista({ conversaciones, verConversacion, esPartner }) {
  const { t } = useTranslation();
  if (!conversaciones.length) {
    return (
      <div className="chat-vacio">
        <FiInbox size={30} aria-hidden />
        <p>{t(esPartner ? 'chat.vacioPartner' : 'chat.vacio')}</p>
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
              <small>{c.cuarto_nombre || t('chat.cuarto', { numero: c.n_cuarto })}</small>
              {leToca(c.reserva_paso, c.soy_dueno)
                ? <span className="chat-turno">{t('chat.turno.tu')} · {t('chat.accion.' + c.reserva_paso)}</span>
                : c.ultimo_texto && <span>{c.ultimo_tipo === 'reserva' ? t('chat.solicitud') : c.ultimo_texto}</span>}
            </span>
            <span className="chat-fila-cuando">
              {c.fecha_ultimo && <time dateTime={c.fecha_ultimo}>{momentoCorto(c.fecha_ultimo, regionActiva())}</time>}
              {c.sin_leer > 0 && <span className="chat-marca" aria-label={t('chat.sinLeer', { total: c.sin_leer })}>{c.sin_leer}</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const ESTADOS_RESERVA = ['Pendiente', 'Aceptada', 'Rechazada', 'Cancelada'];

function TarjetaReserva({ mensaje, esMio, responder, retirar, cambiarReserva }) {
  const { t } = useTranslation();
  const [retirando, setRetirando] = useState(false);
  const estado = mensaje.reserva_estado || 'Pendiente';
  const copia = ESTADOS_RESERVA.includes(estado) ? estado : 'Pendiente';
  // el dueno es quien no pidio la reserva: a el le toca decidir
  const decido = !esMio && estado === 'Pendiente';
  const paso = mensaje.reserva_paso;
  const meToca = leToca(paso, !esMio);
  async function retirarPendiente() {
    setRetirando(true);
    try {
      await retirar(mensaje.reserva_id);
    } finally {
      setRetirando(false);
    }
  }
  return (
    <div className={'chat-reserva chat-reserva-' + estado.toLowerCase()}>
      <p className="chat-reserva-titulo">{t('chat.solicitud')}</p>
      {tocaAlguien(paso) && <p className={meToca ? 'chat-turno' : 'chat-turno chat-turno-otro'}>
        {t(meToca ? 'chat.turno.tu' : esMio ? 'chat.turno.propietario' : 'chat.turno.estudiante')}
      </p>}
      <p className="chat-reserva-texto">{mensaje.vencida_en
        ? t(esMio ? 'plazo.vencida' : 'plazo.vencidaPartner')
        : t(`chat.${paso ? 'paso.' + paso : 'reserva.' + copia}.${esMio ? 'mio' : 'suyo'}`)}</p>
      {estado === 'Aceptada' && <BorradorContrato reservaId={mensaje.reserva_id} pagoDirecto={mensaje.reserva_directa}
        paso={paso} accion={accionDe(paso, 'contrato', !esMio)} />}
      {mensaje.reserva_directa && <PagoDirecto key={estado} reservaId={mensaje.reserva_id} alCerrar={cambiarReserva}
        paso={paso} accion={accionDe(paso, 'pago', !esMio)} />}
      {decido && (
        <div className="chat-reserva-acciones">
          {!mensaje.reserva_directa && <button type="button" className="chat-reserva-si" onClick={() => responder(mensaje.reserva_id, true)}>
            {t('chat.aceptar')}
          </button>}
          <button type="button" className="chat-reserva-no" onClick={() => responder(mensaje.reserva_id, false)}>
            {t(mensaje.reserva_directa ? 'recibo.rechazarSolicitud' : 'chat.rechazar')}
          </button>
        </div>
      )}
      {esMio && estado === 'Pendiente' && (
        <div className="chat-reserva-acciones">
          <button type="button" className="chat-reserva-no" disabled={retirando} onClick={retirarPendiente}>
            {t('chat.retirarSolicitud')}
          </button>
        </div>
      )}
      {estado === 'Cancelada' && mensaje.contrato_confirmado && <AcuerdoConfirmado reservaId={mensaje.reserva_id} pagoDirecto={mensaje.reserva_directa} />}
      <time dateTime={mensaje.fecha_envio}>{hora(mensaje.fecha_envio)}</time>
    </div>
  );
}

function Hilo({ mensajes, usuarioId, responder, retirar, cambiarReserva }) {
  const { t } = useTranslation();
  const fondo = useRef(null);
  useEffect(() => { fondo.current?.scrollIntoView({ block: 'end' }); }, [mensajes.length]);

  if (!mensajes.length) {
    return <div className="chat-vacio"><p>{t('chat.primero')}</p></div>;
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
            {m.tipo === 'reserva'
              ? <TarjetaReserva mensaje={m} esMio={m.autor_id === usuarioId} responder={responder} retirar={retirar} cambiarReserva={cambiarReserva} />
              : (
                <div className={'chat-globo ' + (m.autor_id === usuarioId ? 'chat-mio' : 'chat-suyo')}>
                  {m.texto}
                  <time dateTime={m.fecha_envio}>{hora(m.fecha_envio)}</time>
                </div>
              )}
          </div>
        );
      })}
      <span ref={fondo} />
    </div>
  );
}

// se abre desde la cabecera (BotonMensajes) o desde la ficha de un cuarto
export default function ChatWidget() {
  const { t } = useTranslation();
  const { isAuthenticated, usuarioId, user } = useAuth();
  const { abierto, setAbierto, conversaciones, activa, mensajes, estado, error, preparando, cargandoHilo, reservar, responder, retirar, cambiarReserva, verConversacion, enviar, volver } = useChat();
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!isAuthenticated || !abierto) return null;

  const conversacion = conversaciones.find((c) => c.conversacion_id === activa);

  const cerrar = () => {
    setAbierto(false);
    document.querySelector('[data-abre-mensajes]')?.focus();
  };

  const mandar = async () => {
    const limpio = texto.trim();
    if (!limpio || enviando) return;
    setEnviando(true);
    try {
      // si no salio, lo escrito se queda para reintentar
      if (await enviar(limpio)) setTexto('');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="chat-panel" aria-label={t('chat.mensajes')}>
      <header className="chat-cabecera">
        {(activa || preparando) && (
          <button type="button" className="chat-icono" onClick={volver} aria-label={t('chat.volver')}>
            <FiArrowLeft size={18} />
          </button>
        )}
        <div className="chat-cabecera-texto">
          <h2>{conversacion ? [conversacion.otro_nombre, conversacion.otro_apellido].filter(Boolean).join(' ') : t(preparando ? 'chat.abriendo' : 'chat.mensajes')}</h2>
          <small>
            {conversacion
              ? t(conversacion.soy_dueno ? 'chat.interesado' : 'chat.propietario') + ' · ' + (conversacion.cuarto_nombre || t('chat.cuarto', { numero: conversacion.n_cuarto }))
              : preparando
                ? t('chat.preparando')
                : t('chat.conversaciones', { count: conversaciones.length })}
          </small>
        </div>
        <button type="button" className="chat-icono" onClick={cerrar} aria-label={t('chat.cerrar')}>
          <FiX size={18} />
        </button>
      </header>

      {estado === 'reconectando' && <p className="chat-aviso" role="status">{t('chat.sinConexion')}</p>}
      {error && <p className="chat-aviso" role="alert">{traducirError(error)}</p>}

      <div className="chat-cuerpo">
        {preparando || cargandoHilo
          ? <div className="chat-espera" role="status" aria-label={t('chat.abriendoHilo')}><span /><span /><span /></div>
          : activa
            ? <Hilo mensajes={mensajes} usuarioId={usuarioId} responder={responder} retirar={retirar} cambiarReserva={cambiarReserva} />
            : <Lista conversaciones={conversaciones} verConversacion={verConversacion} esPartner={user?.rol_id === ROLES.PARTNER} />}
      </div>

      {activa && conversacion && !conversacion.soy_dueno && (
        conversacion.reserva_estado === 'Pendiente' || conversacion.reserva_estado === 'Aceptada'
          ? null
          : conversacion.cuarto_publico
            ? conversacion.tarifas_directas ? (
              <TarifasReserva key={conversacion.conversacion_id} cuartoId={conversacion.cuarto_id} reservar={reservar} />
            ) : (
              <button type="button" className="chat-reservar" onClick={() => reservar()}>
                {t('chat.reservar')}
              </button>
            )
            : <p className="chat-nota">{t('chat.noDisponible')}</p>
      )}

      {(activa || preparando) && (
        <form className="chat-pie" onSubmit={(e) => { e.preventDefault(); mandar(); }}>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); mandar(); } }}
            placeholder={t('chat.escribe')}
            aria-label={t('chat.escribe')}
            maxLength={1000}
            rows={1}
          />
          <button type="submit" className="chat-enviar" disabled={!texto.trim() || enviando} aria-label={t('chat.enviar')}>
            <FiSend size={18} />
          </button>
        </form>
      )}
    </section>
  );
}
