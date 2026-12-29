import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  abrirConversacion, escucharChat, fetchConversaciones, fetchMensajes,
  enviarMensaje, marcarLeidos, pedirReserva, responderReserva, retirarSolicitud,
} from '@/infrastructure/services/chat.service';
import { useAuth } from './AuthContext';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { isAuthenticated, usuarioId } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [preparando, setPreparando] = useState(false);
  const [cargandoHilo, setCargandoHilo] = useState(false);
  const [conversaciones, setConversaciones] = useState([]);
  const [activa, setActiva] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [estado, setEstado] = useState('conectando');
  const [error, setError] = useState('');
  const activaRef = useRef(null);

  const cambiarActiva = useCallback((id) => {
    if (id) setPreparando(false);
    activaRef.current = id;
    setActiva(id);
  }, []);

  const recargarLista = useCallback(async () => {
    try {
      const { conversaciones: lista } = await fetchConversaciones();
      setConversaciones(lista);
    } catch {
      // la lista se vuelve a pedir sola en el proximo aviso
    }
  }, []);

  const verConversacion = useCallback(async (id) => {
    cambiarActiva(id);
    setMensajes([]);
    setError('');
    setCargandoHilo(true);
    try {
      const { mensajes: hilo } = await fetchMensajes(id);
      setMensajes(hilo);
      setCargandoHilo(false);
      await marcarLeidos(id);
      setConversaciones((previas) =>
        previas.map((c) => (c.conversacion_id === id ? { ...c, sin_leer: 0 } : c))
      );
    } catch (fallo) {
      setError(fallo.message);
      setCargandoHilo(false);
    }
  }, [cambiarActiva]);

  // el enlace del cuarto: abre el hilo que ya existe o crea el nuevo
  const escribirSobreCuarto = useCallback(async (cuartoId, ofertaId) => {
    setAbierto(true);
    setError('');
    // mientras se abre, el panel ya se comporta como un hilo: si no, se veria la lista de cuartos
    setPreparando(true);
    try {
      const { conversacion } = await abrirConversacion(cuartoId, ofertaId);
      // la lista primero: de ella sale el nombre y el cuarto que lleva la cabecera
      await recargarLista();
      await verConversacion(conversacion.conversacion_id);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setPreparando(false);
    }
  }, [recargarLista, verConversacion]);

  // a quien le toca lo sabe el servidor: tras cualquier cambio se le vuelve a preguntar
  const refrescarPasos = useCallback(async () => {
    const id = activaRef.current;
    if (!id) return;
    try {
      const { mensajes: hilo } = await fetchMensajes(id);
      if (activaRef.current !== id) return;
      const pasos = new Map(hilo.filter((m) => m.reserva_id).map((m) => [m.reserva_id, m.reserva_paso]));
      setMensajes((previos) => previos.map((m) =>
        (pasos.has(m.reserva_id) ? { ...m, reserva_paso: pasos.get(m.reserva_id) } : m)));
    } catch {
      // la tarjeta sigue diciendo su estado; el paso vuelve en el proximo cambio
    }
  }, []);

  // la tarjeta de la reserva se queda en el hilo y cambia de estado donde esta
  const cambiarReserva = useCallback((reserva) => {
    setMensajes((previos) => previos.map((m) =>
      (m.reserva_id === reserva.reserva_id ? {
        ...m,
        reserva_estado: reserva.estado,
        reserva_paso: reserva.estado === m.reserva_estado ? m.reserva_paso : null,
        vencida_en: reserva.vencida_en ?? m.vencida_en,
        contrato_confirmado: reserva.contrato_confirmado ?? m.contrato_confirmado,
      } : m)));
    recargarLista();
    refrescarPasos();
  }, [recargarLista, refrescarPasos]);

  const reservar = useCallback(async (pagoDirecto) => {
    const id = activaRef.current;
    if (!id) return;
    setError('');
    try {
      const { mensaje } = await (pagoDirecto ? pedirReserva(id, pagoDirecto) : pedirReserva(id));
      setMensajes((previos) => [...previos, mensaje]);
      recargarLista();
      refrescarPasos();
    } catch (fallo) {
      setError(fallo.message);
    }
  }, [recargarLista, refrescarPasos]);

  const retirar = useCallback(async (reservaId) => {
    setError('');
    try {
      const { reserva } = await retirarSolicitud(reservaId);
      cambiarReserva(reserva);
    } catch (fallo) {
      setError(fallo.message);
    }
  }, [cambiarReserva]);

  const responder = useCallback(async (reservaId, acepta) => {
    setError('');
    try {
      const { reserva } = await responderReserva(reservaId, acepta);
      cambiarReserva(reserva);
    } catch (fallo) {
      setError(fallo.message);
    }
  }, [cambiarReserva]);

  const enviar = useCallback(async (texto) => {
    const id = activaRef.current;
    if (!id) return false;
    setError('');
    try {
      const { mensaje } = await enviarMensaje(id, texto);
      setMensajes((previos) => [...previos, mensaje]);
      recargarLista();
      return true;
    } catch (fallo) {
      setError(fallo.message);
      return false;
    }
  }, [recargarLista]);

  // lo que llega mientras la pagina esta abierta entra sin recargar
  useEffect(() => {
    if (!isAuthenticated) {
      setConversaciones([]);
      setMensajes([]);
      cambiarActiva(null);
      return undefined;
    }

    recargarLista();
    return escucharChat((tipo, datos) => {
      if (tipo === 'mensaje') {
        if (datos.conversacion_id === activaRef.current) {
          setMensajes((previos) => (previos.some((m) => m.mensaje_id === datos.mensaje_id) ? previos : [...previos, datos]));
          marcarLeidos(datos.conversacion_id).catch(() => {});
        }
        recargarLista();
        if (datos.tipo === 'reserva') refrescarPasos();
      }
      if (tipo === 'reserva') {
        cambiarReserva(datos);
      }
      if (tipo === 'leidos') {
        setMensajes((previos) => previos.map((m) => ({ ...m, leido: true })));
      }
    }, setEstado);
  }, [isAuthenticated, usuarioId, recargarLista, cambiarActiva, cambiarReserva, refrescarPasos]);

  const sinLeer = useMemo(
    () => conversaciones.reduce((total, c) => total + (c.sin_leer || 0), 0),
    [conversaciones]
  );

  const valor = useMemo(() => ({
    abierto, setAbierto, conversaciones, activa, mensajes, sinLeer, estado, error,
    preparando,
    cargandoHilo,
    reservar, responder, retirar, cambiarReserva,
    verConversacion, escribirSobreCuarto, enviar, volver: () => cambiarActiva(null),
  }), [abierto, preparando, cargandoHilo, reservar, responder, retirar, cambiarReserva, conversaciones, activa, mensajes, sinLeer, estado, error, verConversacion, escribirSobreCuarto, enviar, cambiarActiva]);

  return <ChatContext.Provider value={valor}>{children}</ChatContext.Provider>;
}

export const useChat = () => {
  const contexto = useContext(ChatContext);
  if (!contexto) throw new Error('useChat debe usarse dentro de un ChatProvider');
  return contexto;
};
