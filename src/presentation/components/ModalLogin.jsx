import { useEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiEye, FiEyeOff, FiX } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { api } from '@/infrastructure/http';
import { recoverPassword, verifyRecoveryCode, changePassword } from '@/infrastructure/services/recoverPassword.service';
import './acceso.css';
import Daylight from './Daylight';

function FotoAcceso() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 741px)');
    const sync = () => setVisible(desktop.matches);
    sync();
    desktop.addEventListener('change', sync);
    return () => desktop.removeEventListener('change', sync);
  }, []);

  return <div className="acceso-foto" aria-hidden="true">
    {visible && <Daylight src="/home/owner-cycle.mp4" introSeconds={4}
      posters={{ day: '/home/owner-day.webp', golden: '/home/owner.webp', night: '/home/owner-night.webp' }} />}
    <img className="acceso-logo" src="/viveaca-com-sm.svg" alt="" />
  </div>;
}

const titulos = {
  correo: 'Ingresa o crea tu cuenta',
  codigo: 'Confirma tu correo',
  clave: 'Ingresa tu contraseña',
  nombre: '¿Cómo te llamas?',
  registro: 'Crea tu contraseña',
  recuperar: 'Recupera tu cuenta',
  nueva: 'Elige una nueva contraseña',
};

function Clave({ nueva }) {
  const [visible, mostrar] = useState(false);
  return <label>{nueva ? 'Contraseña nueva' : 'Contraseña'}
    <span className="acceso-clave">
      <input required type={visible ? 'text' : 'password'} name="password"
        autoComplete={nueva ? 'new-password' : 'current-password'} minLength={nueva ? 12 : 1} />
      <button type="button" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        onClick={() => mostrar(!visible)}>{visible ? <FiEyeOff /> : <FiEye />}</button>
    </span>
    {nueva && <small>Usa al menos 12 caracteres.</small>}
  </label>;
}

export default function ModalLogin({ isOpen, onClose, soloCorreo = false, mensaje }) {
  return isOpen ? <Acceso cerrar={onClose} soloCorreo={soloCorreo} mensaje={mensaje} /> : null;
}

function Acceso({ cerrar, soloCorreo, mensaje }) {
  const { login, loginWithGoogle, aplicarSesion } = useAuth();
  const dialog = useRef(null);
  const [paso, ir] = useState('correo');
  const [email, correo] = useState('');
  const [persona, datos] = useState({});
  const [permiso, autorizar] = useState('');
  const [codigo, guardarCodigo] = useState('');
  const [error, fallo] = useState('');
  const [aviso, avisar] = useState('');
  const [ocupado, esperar] = useState(false);
  const [espera, contar] = useState(0);
  const nuevo = paso === 'registro' || paso === 'nueva';
  const confirmar = paso === 'codigo' || paso === 'recuperar';

  useEffect(() => {
    const el = dialog.current;
    el.showModal?.();
    return () => el.close?.();
  }, []);
  useEffect(() => {
    dialog.current.querySelector('form input:not([type=hidden])')?.focus();
  }, [paso]);
  useEffect(() => {
    if (!espera) return;
    const id = setTimeout(() => contar(espera - 1), 1000);
    return () => clearTimeout(id);
  }, [espera]);

  function cambiar(destino) {
    fallo('');
    avisar('');
    ir(destino);
  }
  async function ejecutar(tarea) {
    if (ocupado) return;
    esperar(true);
    fallo('');
    try { await tarea(); }
    catch (e) { fallo(e.message || 'No pudimos continuar. Inténtalo otra vez.'); }
    finally { esperar(false); }
  }
  async function enviar(recuperar = false) {
    const respuesta = recuperar ? await recoverPassword(email) : await api.post('/usuario/acceso/enviar', { email });
    cambiar(recuperar ? 'recuperar' : 'codigo');
    avisar(respuesta?.local ? 'Modo local. Consulta el código en el registro del servidor.' :
      recuperar ? 'Si tienes cuenta, recibirás un código por correo.' : 'Revisa tu correo. El código vence en 10 minutos.');
    contar(60);
  }
  function continuar(e) {
    e.preventDefault();
    const campos = Object.fromEntries(new FormData(e.currentTarget));
    ejecutar(async () => {
      if (paso === 'correo') {
        const resultado = await api.post('/usuario/acceso/identificar', { email });
        return resultado.existente ? cambiar('clave') : enviar();
      }
      if (paso === 'codigo') {
        const r = await api.post('/usuario/acceso/comprobar', { email, codigo: campos.codigo });
        autorizar(r.permiso || '');
        return cambiar(r.paso);
      }
      if (paso === 'nombre') {
        const nombres = Object.fromEntries(Object.entries(campos).map(([k,v]) => [k, v.trim()]));
        if (!nombres.nombre || !nombres.apellido_pa) return fallo('Escribe tu nombre y primer apellido.');
        datos(nombres);
        return cambiar('registro');
      }
      if (paso === 'recuperar') {
        await verifyRecoveryCode(email, campos.codigo);
        guardarCodigo(campos.codigo);
        return cambiar('nueva');
      }
      if (nuevo && new TextEncoder().encode(campos.password).length > 72) return fallo('La contraseña supera los 72 bytes. Acórtala un poco.');
      if (paso === 'registro') {
        const sesion = await api.post('/usuario/acceso/crear', { ...persona, email, permiso,
          password: campos.password, acepta: campos.acepta === 'on' });
        aplicarSesion(sesion);
      } else {
        if (paso === 'nueva') await changePassword(email, codigo, campos.password);
        await login({ email, password: campos.password });
      }
      cerrar();
    });
  }
  const anterior = { registro: 'nombre', recuperar: 'clave', nueva: 'recuperar' };
  return <dialog className="acceso" ref={dialog} aria-labelledby="acceso-titulo" onCancel={cerrar}
    onClick={e => { if (e.target === dialog.current) cerrar(); }}>
    <div className="acceso-panel">
      <FotoAcceso />
      <div className="acceso-cuerpo">
        <header>
          {paso !== 'correo' && <button type="button" disabled={ocupado} aria-label="Volver"
            onClick={() => cambiar(anterior[paso] || 'correo')}><FiArrowLeft /></button>}
          <span>{permiso && ['nombre','registro'].includes(paso) ? 'Registro · ' + (paso === 'nombre' ? '1 de 2' : '2 de 2') : 'Viveaca'}</span>
          <button type="button" aria-label="Cerrar" onClick={cerrar}><FiX /></button>
        </header>
        <h2 id="acceso-titulo">{titulos[paso]}</h2>
        {paso === 'correo' && mensaje && <p>{mensaje}</p>}
        {paso !== 'correo' && <button className="acceso-email" disabled={ocupado} onClick={() => cambiar('correo')}>{email} · Cambiar</button>}
        {aviso && <p role="status">{aviso}</p>}
        <form key={paso} onSubmit={continuar}>
          {paso === 'correo' && <label>Correo electrónico
            <input type="email" required maxLength={150} placeholder="Correo E-mail" name="email"
              autoComplete="email" value={email} onChange={e => { correo(e.target.value.trim()); autorizar(''); datos({}); }} />
          </label>}
          {confirmar && <label>Código de seis dígitos
            <input required inputMode="numeric" autoComplete="one-time-code" name="codigo" pattern="[0-9]{6}" maxLength={6} placeholder="000000" />
          </label>}
          {paso === 'nombre' && <>
            <label>Nombres<input required maxLength={100} name="nombre" autoComplete="given-name" defaultValue={persona.nombre} /></label>
            <div className="acceso-apellidos">
              <label>Primer apellido<input required maxLength={100} name="apellido_pa" autoComplete="family-name" defaultValue={persona.apellido_pa} /></label>
              <label>Segundo apellido<input maxLength={100} name="apellido_ma" placeholder="Opcional" defaultValue={persona.apellido_ma} /></label>
            </div>
          </>}
          {(nuevo || paso === 'clave') && <>
            <input type="hidden" name="username" value={email} autoComplete="username" />
            <Clave nueva={nuevo} />
          </>}
          {paso === 'registro' && <label className="acceso-legal">
            <input type="checkbox" name="acepta" required />
            <span>Acepto los <a href="/legal/terms" target="_blank" rel="noreferrer">términos y condiciones</a> y he leído la <a href="/legal/privacy" target="_blank" rel="noreferrer">política de privacidad</a>.</span>
          </label>}
          {error && <p role="alert">{error}</p>}
          <button disabled={ocupado} className="acceso-accion">{ocupado ? 'Un momento…' :
            ({ clave: 'Ingresar', registro: 'Crear cuenta', nueva: 'Guardar e ingresar' })[paso] || 'Continuar'}<FiArrowRight /></button>
          {paso === 'clave' && <button type="button" disabled={ocupado} onClick={() => ejecutar(() => enviar(true))}>¿Olvidaste tu contraseña?</button>}
          {confirmar && <button type="button" disabled={ocupado || espera > 0} onClick={() => ejecutar(() => enviar(paso === 'recuperar'))}>
            Reenviar código{espera > 0 && ' en ' + espera + ' s'}</button>}
        </form>
        {paso === 'correo' && !soloCorreo && <><div className="acceso-separador">o ingresa con</div><button type="button" className="acceso-google" disabled={ocupado} onClick={() => ejecutar(loginWithGoogle)}><FcGoogle />Google</button></>}
      </div>
    </div>
  </dialog>;
}
