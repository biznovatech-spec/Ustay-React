import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiAlertCircle, FiHelpCircle, FiSend, FiX } from 'react-icons/fi';
import { fetchChatbot, preguntarChatbot } from '@/infrastructure/services/chatbot.service';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useChat } from '@/presentation/contexts/ChatContext';
import { Button } from '@/presentation/components/common/Button';
import { traducirError } from '@/shared/errores';
import { ROLES } from '@/shared/roles';
import './asistente.css';

// el mismo tope que pone el servidor
const LARGO = 500;

const SUGERENCIAS = {
  visitante: ['ayuda.p1', 'ayuda.p3', 'ayuda.p4'],
  estudiante: ['ayuda.p1', 'ayuda.p3', 'ayuda.p2'],
  partner: ['asistente.publicar', 'asistente.responder', 'ayuda.p5'],
};

const FALLOS = {
  chatbot_error: 'asistente.fallo',
  chatbot_respuesta_invalida: 'asistente.fallo',
  chatbot_sin_tiempo: 'asistente.demora',
};

// cada accion viene ya resuelta por el servidor: aqui solo se elige con que se dibuja
function Acciones({ acciones, alElegir, preguntar }) {
  if (!acciones.length) return null;
  return (
    <div className="asistente-enlaces">
      {acciones.map((accion, i) => {
        const comun = { key: i, size: 'sm', variant: 'outline', children: accion.etiqueta };
        if (accion.tipo === 'navegar') return <Button {...comun} to={accion.ruta} onClick={alElegir} />;
        if (accion.tipo === 'whatsapp') {
          return <Button {...comun} href={accion.enlace} target="_blank" rel="noreferrer" />;
        }
        return <Button {...comun} onClick={() => preguntar(accion.mensaje)} />;
      })}
    </div>
  );
}

function Panel({ perfil, enPanel }) {
  const { t } = useTranslation();
  const { abierto: chatAbierto, setAbierto: mostrarChat } = useChat();
  const [abierto, setAbierto] = useState(false);
  const [apagado, setApagado] = useState(false);
  // la conversacion vive solo aqui: no se guarda en el navegador ni en el servidor
  const [turnos, setTurnos] = useState([]);
  const [texto, setTexto] = useState('');
  const boton = useRef(null);
  const panel = useRef(null);
  const campo = useRef(null);
  const cuerpo = useRef(null);
  const devolverFoco = useRef(false);
  const id = useId();

  // los dos paneles ocupan el mismo sitio en el movil: al abrir los mensajes este se cierra
  if (abierto && chatAbierto) setAbierto(false);

  const ultimo = turnos.at(-1);
  const enCurso = ultimo?.estado === 'enviando';

  // en una pantalla tactil, llevar el foco al campo abriria el teclado encima de las preguntas
  const enfocar = () => {
    const tactil = window.matchMedia('(pointer: coarse)').matches;
    (tactil || !campo.current ? panel : campo).current?.focus();
  };

  useEffect(() => {
    if (abierto) enfocar();
    else if (devolverFoco.current) boton.current?.focus();
    devolverFoco.current = false;
  }, [abierto, apagado]);

  // se muestra el comienzo de la ultima respuesta, aunque no quepa entera
  useEffect(() => {
    const caja = cuerpo.current;
    if (!caja || !turnos.length) return;
    const respuesta = caja.querySelector('[data-ultima]');
    caja.scrollTop = respuesta ? respuesta.offsetTop - 16 : caja.scrollHeight;
  }, [abierto, turnos]);

  const abrir = () => {
    mostrarChat(false);
    setAbierto(true);
  };

  const cerrar = () => {
    devolverFoco.current = true;
    setAbierto(false);
  };

  // en el movil el panel tapa la pagina a la que lleva el enlace
  const alElegir = () => { if (window.matchMedia('(max-width: 640px)').matches) setAbierto(false); };

  const preguntar = async (mensaje, previos = turnos) => {
    const anotar = (cambio) => setTurnos([...previos, { mensaje, ...cambio }]);
    anotar({ estado: 'enviando' });
    enfocar();
    try {
      const datos = await preguntarChatbot({ mensaje });
      anotar({ estado: 'respondido', respuesta: datos.mensaje, acciones: datos.acciones || [], degradado: datos.degradado });
    } catch (fallo) {
      const codigo = fallo.body?.codigo;
      anotar({ estado: 'fallido', fallo: FALLOS[codigo] ? t(FALLOS[codigo]) : traducirError(fallo.message) });
      if (codigo === 'chatbot_no_configurado') setApagado(true);
    }
  };

  const enviar = (evento) => {
    evento.preventDefault();
    const mensaje = texto.trim();
    if (!mensaje || enCurso) return;
    setTexto('');
    preguntar(mensaje);
  };

  const acciones = (lista) => <Acciones acciones={lista} alElegir={alElegir} preguntar={preguntar} />;

  if (!abierto) {
    if (chatAbierto || apagado) return null;
    return (
      <button type="button" ref={boton} className="asistente-boton" data-ims={enPanel || undefined} onClick={abrir}>
        <FiHelpCircle size={20} aria-hidden />
        <span>{t('asistente.boton')}</span>
      </button>
    );
  }

  return (
    <section ref={panel} role="dialog" aria-labelledby={`${id}-titulo`} tabIndex={-1} className="asistente-panel" data-ims={enPanel || undefined}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } }}>
      <header className="asistente-cabecera">
        <div>
          <h2 id={`${id}-titulo`}>{t('asistente.titulo')}</h2>
          <p>{t('asistente.nota')}</p>
        </div>
        <button type="button" className="asistente-cerrar" onClick={cerrar} aria-label={t('asistente.cerrar')}>
          <FiX size={20} aria-hidden />
        </button>
      </header>

      <div ref={cuerpo} className="asistente-cuerpo" role="region" aria-label={t('asistente.conversacion')} tabIndex={0}>
        {!turnos.length && !apagado && (
          <div className="asistente-inicio">
            <p>{t('asistente.vacio')}</p>
            <ul>
              {SUGERENCIAS[perfil].map((clave) => (
                <li key={clave}><button type="button" onClick={() => preguntar(t(clave))}>{t(clave)}</button></li>
              ))}
            </ul>
          </div>
        )}

        <div role="log" className="asistente-hilo">
          {turnos.map((turno, i) => (
            <div key={i} className="asistente-turno">
              <div className="asistente-pregunta">
                <p><span className="sr-only">{t('asistente.tu')}: </span>{turno.mensaje}</p>
                <small>{t(`asistente.estado.${turno.estado}`)}</small>
              </div>
              {turno.estado === 'respondido' && (
                <div className="asistente-respuesta" data-ultima={turno === ultimo || undefined}>
                  <p><span className="sr-only">{t('asistente.boton')}: </span>{turno.respuesta}</p>
                  {turno.degradado && <strong>{t('asistente.noResuelta')}</strong>}
                  {acciones(turno.acciones)}
                </div>
              )}
            </div>
          ))}
        </div>

        <p role="status" className="asistente-espera">
          {enCurso && <><span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" />{t('asistente.buscando')}</>}
        </p>

        {apagado ? (
          <div role="alert" className="asistente-aviso">
            <p>{t('asistente.noDisponible')}</p>
            <Button size="sm" variant="outline" to="/help" onClick={alElegir}>{t('perfil.nav.ayuda')}</Button>
          </div>
        ) : ultimo?.estado === 'fallido' && (
          <div role="alert" className="asistente-aviso" data-fallo>
            <p><FiAlertCircle size={18} aria-hidden />{ultimo.fallo}</p>
            <Button size="sm" variant="outline" onClick={() => preguntar(ultimo.mensaje, turnos.slice(0, -1))}>{t('asistente.reintentar')}</Button>
          </div>
        )}
      </div>

      {!apagado && (
        <form className="asistente-pie" onSubmit={enviar}>
          <textarea
            ref={campo}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) enviar(e); }}
            placeholder={t('asistente.escribe')}
            aria-label={t('asistente.escribe')}
            aria-describedby={`${id}-aviso`}
            maxLength={LARGO}
            rows={1}
          />
          <button type="submit" disabled={!texto.trim() || enCurso} aria-label={t('asistente.enviar')}>
            <FiSend size={18} aria-hidden />
          </button>
          <p id={`${id}-aviso`}>
            {texto.length >= LARGO - 100 && <strong>{t('asistente.largo', { usados: texto.length, maximo: LARGO })}</strong>}
            {t('asistente.aviso')}
          </p>
        </form>
      )}
    </section>
  );
}

export default function Asistente({ enPanel = false }) {
  const { user, usuarioId } = useAuth();
  const [disponible, setDisponible] = useState(false);
  const rol = user?.rol_id;
  // administracion e inspeccion no son su publico
  const ajeno = rol === ROLES.ADMINISTRADOR || rol === ROLES.INSPECTOR;

  // sin un flujo conectado no se ofrece: seria un boton que solo sabe disculparse
  useEffect(() => {
    if (ajeno) return;
    fetchChatbot().then((r) => setDisponible(r?.disponible === true)).catch(() => setDisponible(false));
  }, [ajeno]);

  if (ajeno || !disponible) return null;

  const perfil = rol === ROLES.PARTNER ? 'partner' : user ? 'estudiante' : 'visitante';
  // con otra cuenta la conversacion empieza de cero
  return <Panel key={usuarioId ?? perfil} perfil={perfil} enPanel={enPanel} />;
}
