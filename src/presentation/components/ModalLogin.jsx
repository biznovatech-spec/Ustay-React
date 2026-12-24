import { useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { FiArrowLeft, FiArrowRight, FiEye, FiEyeOff, FiX } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { api } from '@/infrastructure/http';
import { recoverPassword, verifyRecoveryCode, changePassword } from '@/infrastructure/services/recoverPassword.service';
import { traducirError } from '@/shared/errores';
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
    <img className="acceso-logo" src="/viveaca-com-sm.webp" alt="" />
  </div>;
}

function Clave({ nueva }) {
  const { t } = useTranslation();
  const [visible, mostrar] = useState(false);
  return <label>{t(nueva ? 'acceso.contrasenaNueva' : 'acceso.contrasena')}
    <span className="acceso-clave">
      <input required type={visible ? 'text' : 'password'} name="password"
        autoComplete={nueva ? 'new-password' : 'current-password'} minLength={nueva ? 12 : 1} />
      <button type="button" aria-label={t(visible ? 'acceso.ocultar' : 'acceso.mostrar')}
        onClick={() => mostrar(!visible)}>{visible ? <FiEyeOff /> : <FiEye />}</button>
    </span>
    {nueva && <small>{t('acceso.minimo')}</small>}
  </label>;
}

export default function ModalLogin({ isOpen, onClose, soloCorreo = false, mensaje }) {
  return isOpen ? <Acceso cerrar={onClose} soloCorreo={soloCorreo} mensaje={mensaje} /> : null;
}

function Acceso({ cerrar, soloCorreo, mensaje }) {
  const { t } = useTranslation();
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
    catch (e) { fallo(e.message ? traducirError(e.message) : t('acceso.errorGeneral')); }
    finally { esperar(false); }
  }
  async function enviar(recuperar = false) {
    const respuesta = recuperar ? await recoverPassword(email) : await api.post('/usuario/acceso/enviar', { email });
    cambiar(recuperar ? 'recuperar' : 'codigo');
    avisar(t(respuesta?.local ? 'acceso.modoLocal' : recuperar ? 'acceso.avisoRecuperar' : 'acceso.avisoCodigo'));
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
        if (!nombres.nombre || !nombres.apellido_pa) return fallo(t('acceso.faltaNombre'));
        datos(nombres);
        return cambiar('registro');
      }
      if (paso === 'recuperar') {
        await verifyRecoveryCode(email, campos.codigo);
        guardarCodigo(campos.codigo);
        return cambiar('nueva');
      }
      if (nuevo && new TextEncoder().encode(campos.password).length > 72) return fallo(t('acceso.claveLarga'));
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
          {paso !== 'correo' && <button type="button" disabled={ocupado} aria-label={t('acceso.volver')}
            onClick={() => cambiar(anterior[paso] || 'correo')}><FiArrowLeft /></button>}
          <span>{permiso && ['nombre','registro'].includes(paso) ? t('acceso.progreso', { paso: paso === 'nombre' ? 1 : 2 }) : 'Viveaca'}</span>
          <button type="button" aria-label={t('acceso.cerrar')} onClick={cerrar}><FiX /></button>
        </header>
        <h2 id="acceso-titulo">{t('acceso.titulos.' + paso)}</h2>
        {paso === 'correo' && mensaje && <p>{mensaje}</p>}
        {paso !== 'correo' && <button className="acceso-email" disabled={ocupado} onClick={() => cambiar('correo')}>{t('acceso.cambiarCorreo', { correo: email })}</button>}
        {aviso && <p role="status">{aviso}</p>}
        <form key={paso} onSubmit={continuar}>
          {paso === 'correo' && <label>{t('acceso.correo')}
            <input type="email" required maxLength={150} placeholder={t('acceso.correoEjemplo')} name="email"
              autoComplete="email" value={email} onChange={e => { correo(e.target.value.trim()); autorizar(''); datos({}); }} />
          </label>}
          {confirmar && <label>{t('acceso.codigo')}
            <input required inputMode="numeric" autoComplete="one-time-code" name="codigo" pattern="[0-9]{6}" maxLength={6} placeholder="000000" />
          </label>}
          {paso === 'nombre' && <>
            <label>{t('acceso.nombres')}<input required maxLength={100} name="nombre" autoComplete="given-name" defaultValue={persona.nombre} /></label>
            <div className="acceso-apellidos">
              <label>{t('acceso.primerApellido')}<input required maxLength={100} name="apellido_pa" autoComplete="family-name" defaultValue={persona.apellido_pa} /></label>
              <label>{t('acceso.segundoApellido')}<input maxLength={100} name="apellido_ma" placeholder={t('acceso.opcional')} defaultValue={persona.apellido_ma} /></label>
            </div>
          </>}
          {(nuevo || paso === 'clave') && <>
            <input type="hidden" name="username" value={email} autoComplete="username" />
            <Clave nueva={nuevo} />
          </>}
          {paso === 'registro' && <label className="acceso-legal">
            <input type="checkbox" name="acepta" required />
            <span><Trans t={t} i18nKey="acceso.legal" components={{
              terminos: <a href="/legal/terms" target="_blank" rel="noreferrer" />,
              privacidad: <a href="/legal/privacy" target="_blank" rel="noreferrer" />,
            }} /></span>
          </label>}
          {error && <p role="alert">{error}</p>}
          <button disabled={ocupado} className="ui-button acceso-accion">{t('acceso.' + (ocupado ? 'espera' :
            ({ clave: 'ingresar', registro: 'crear', nueva: 'guardarIngresar' })[paso] || 'continuar'))}<FiArrowRight /></button>
          {paso === 'clave' && <button type="button" disabled={ocupado} onClick={() => ejecutar(() => enviar(true))}>{t('acceso.olvidaste')}</button>}
          {confirmar && <button type="button" disabled={ocupado || espera > 0} onClick={() => ejecutar(() => enviar(paso === 'recuperar'))}>
            {espera > 0 ? t('acceso.reenviarEn', { segundos: espera }) : t('acceso.reenviar')}</button>}
        </form>
        {paso === 'correo' && !soloCorreo && <><div className="acceso-separador">{t('acceso.otraForma')}</div><button type="button" data-variant="outline" className="ui-button acceso-google" disabled={ocupado} onClick={() => ejecutar(loginWithGoogle)}><FcGoogle />Google</button></>}
      </div>
    </div>
  </dialog>;
}
