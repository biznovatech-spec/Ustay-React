import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FcGoogle } from 'react-icons/fc';
import { FiCheckCircle, FiLock, FiMail } from 'react-icons/fi';
import { changePassword, enviarCodigoCorreo, updateEmail, verificarCorreo } from '@/infrastructure/services/user.service';
import Alert from '@/presentation/components/common/Alert';
import { ProfileSkeleton } from '@/presentation/components/common/skeleton';
import { regionActiva } from '@/i18n';
import { traducirError } from '@/shared/errores';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { usePerfil } from './usePerfil';
import { SettingCard, EditForm } from './piezas';
import CerrarCuenta from './CerrarCuenta';

const campo = 'profile-field';
const MINIMO = 8;

const Metodo = ({ Icono, titulo, detalle, estado, children }) => (
  <div className="profile-row flex flex-wrap items-center justify-between gap-4">
    <div className="flex items-start gap-3">
      <Icono className="profile-icono" />
      <div>
        <p className="profile-value">{titulo}</p>
        <p className="profile-label">{detalle}</p>
      </div>
    </div>
    <div className="flex items-center gap-3">
      {estado}
      {children}
    </div>
  </div>
);

const Etiqueta = ({ activa, si, no }) => (
  <span
    className={activa ? 'profile-tag profile-tag-si' : 'profile-tag'}
  >
    {activa ? si : no}
  </span>
);

export default function SecurityProfile() {
  const { t } = useTranslation();
  const { perfil, setPerfil, cargando, error } = usePerfil();
  const { renovarToken, refrescarUsuario } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [claves, setClaves] = useState({ actual: '', nueva: '', repetida: '' });
  const [correoAbierto, setCorreoAbierto] = useState(false);
  const [correoNuevo, setCorreoNuevo] = useState('');
  const [claveCorreo, setClaveCorreo] = useState('');
  const [codigo, setCodigo] = useState(null);

  if (cargando) return <ProfileSkeleton filas={3} />;
  if (error || !perfil) {
    return <p className="text-center text-red-500">{t('seguridad.errorCargar')}</p>;
  }

  const cambiar = (clave) => (evento) =>
    setClaves((previas) => ({ ...previas, [clave]: evento.target.value }));

  const cerrar = () => {
    setAbierto(false);
    setClaves({ actual: '', nueva: '', repetida: '' });
  };

  const cerrarCorreo = () => {
    setCorreoAbierto(false);
    setCorreoNuevo('');
    setClaveCorreo('');
  };

  const guardar = async () => {
    if (claves.nueva.length < MINIMO) {
      return setAviso({ mensaje: t('seguridad.corta', { minimo: MINIMO }), tipo: 'error' });
    }
    if (claves.nueva !== claves.repetida) {
      return setAviso({ mensaje: t('seguridad.noCoinciden'), tipo: 'error' });
    }

    setGuardando(true);
    try {
      // el servidor cierra las demas sesiones y entrega un token nuevo para esta
      const respuesta = await changePassword(claves.actual, claves.nueva);
      renovarToken(respuesta?.token);
      setAviso({ mensaje: t('seguridad.actualizada'), tipo: 'success' });
      cerrar();
    } catch (fallo) {
      setAviso({ mensaje: fallo.message || t('seguridad.errorCambiar'), tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const guardarCorreo = async () => {
    const direccion = correoNuevo.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(direccion)) {
      return setAviso({ mensaje: t('seguridad.correoInvalido'), tipo: 'error' });
    }
    if (direccion.toLowerCase() === perfil.correo_electronico.toLowerCase()) {
      return setAviso({ mensaje: t('seguridad.correoIgual'), tipo: 'error' });
    }

    setGuardando(true);
    try {
      const respuesta = await updateEmail(direccion, claveCorreo);
      if (respuesta?.user) setPerfil(respuesta.user);
      refrescarUsuario();
      setAviso({ mensaje: t('seguridad.correoActualizado'), tipo: 'success' });
      cerrarCorreo();
    } catch (fallo) {
      setAviso({ mensaje: traducirError(fallo.message) || t('seguridad.errorCambiar'), tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const pedirCodigo = async () => {
    setGuardando(true);
    try {
      const respuesta = await enviarCodigoCorreo();
      setCodigo('');
      setAviso({ mensaje: t(respuesta?.local ? 'acceso.modoLocal' : 'seguridad.codigoEnviado'), tipo: 'success' });
    } catch (fallo) {
      setAviso({ mensaje: traducirError(fallo.message), tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  const confirmarCodigo = async () => {
    setGuardando(true);
    try {
      const respuesta = await verificarCorreo(codigo.trim());
      if (respuesta?.user) setPerfil(respuesta.user);
      refrescarUsuario();
      setCodigo(null);
      setAviso({ mensaje: t('seguridad.correoVerificado'), tipo: 'success' });
    } catch (fallo) {
      setAviso({ mensaje: traducirError(fallo.message), tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-6">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}

      <SettingCard titulo={t('seguridad.titulo')} descripcion={t('seguridad.nota')}>
        <Metodo
          Icono={FiMail}
          titulo={t('seguridad.correo')}
          detalle={perfil.correo_electronico}
          estado={
            <Etiqueta
              activa={perfil.correo_verificado}
              si={t('comun.verificado')}
              no={t('seguridad.sinVerificar')}
            />
          }
        >
          {!perfil.correo_verificado && codigo === null && !correoAbierto && (
            <button type="button" onClick={pedirCodigo} disabled={guardando} className="profile-action">
              {t('seguridad.verificar')}
            </button>
          )}
          {!correoAbierto && (
            <button type="button" onClick={() => setCorreoAbierto(true)} className="profile-action"
              aria-label={t('seguridad.cambiarCorreo')}>
              {t('seguridad.cambiar')}
            </button>
          )}
        </Metodo>

        {correoAbierto && (
          <div className="pt-4">
            <EditForm
              guardando={guardando}
              onGuardar={guardarCorreo}
              onCancelar={cerrarCorreo}
              textoGuardar={t('seguridad.cambiarCorreo')}
            >
              <input
                className={campo}
                type="email"
                value={correoNuevo}
                onChange={(evento) => setCorreoNuevo(evento.target.value)}
                placeholder={t('seguridad.nuevoCorreo')}
                aria-label={t('seguridad.nuevoCorreo')}
                autoFocus
              />
              {perfil.tiene_contrasena && (
                <input
                  className={campo}
                  type="password"
                  autoComplete="current-password"
                  value={claveCorreo}
                  onChange={(evento) => setClaveCorreo(evento.target.value)}
                  placeholder={t('seguridad.actual')}
                  aria-label={t('seguridad.actual')}
                />
              )}
            </EditForm>
          </div>
        )}

        {codigo !== null && !correoAbierto && (
          <div className="pt-4">
            <EditForm
              guardando={guardando}
              onGuardar={confirmarCodigo}
              onCancelar={() => setCodigo(null)}
              textoGuardar={t('seguridad.confirmarCodigo')}
            >
              <input
                className={campo}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={codigo}
                onChange={(evento) => setCodigo(evento.target.value)}
                placeholder={t('acceso.codigo')}
                aria-label={t('acceso.codigo')}
                autoFocus
              />
            </EditForm>
          </div>
        )}

        <Metodo
          Icono={FiLock}
          titulo={t('seguridad.contrasena')}
          detalle={
            perfil.tiene_contrasena
              ? t('seguridad.contrasenaPuesta')
              : t('seguridad.contrasenaSinPoner')
          }
          estado={
            <Etiqueta
              activa={perfil.tiene_contrasena}
              si={t('seguridad.activa')}
              no={t('seguridad.sinConfigurar')}
            />
          }
        >
          {perfil.tiene_contrasena && !abierto && (
            <button
              type="button"
              onClick={() => setAbierto(true)}
              className="profile-action"
              aria-label={t('seguridad.cambiarContrasena')}
            >
              {t('seguridad.cambiar')}
            </button>
          )}
        </Metodo>

        {abierto && (
          <div className="pt-4">
            <EditForm
              guardando={guardando}
              onGuardar={guardar}
              onCancelar={cerrar}
              textoGuardar={t('seguridad.cambiarContrasena')}
            >
              <input
                className={campo}
                type="password"
                value={claves.actual}
                onChange={cambiar('actual')}
                placeholder={t('seguridad.actual')}
                autoFocus
              />
              <input
                className={campo}
                type="password"
                value={claves.nueva}
                onChange={cambiar('nueva')}
                placeholder={t('seguridad.nueva', { minimo: MINIMO })}
              />
              <input
                className={campo}
                type="password"
                value={claves.repetida}
                onChange={cambiar('repetida')}
                placeholder={t('seguridad.repetir')}
              />
            </EditForm>
          </div>
        )}

        <Metodo
          Icono={FcGoogle}
          titulo={t('seguridad.google')}
          detalle={
            perfil.tiene_google
              ? t('seguridad.googleEnlazado')
              : t('seguridad.googleSinEnlazar')
          }
          estado={
            <Etiqueta
              activa={perfil.tiene_google}
              si={t('seguridad.enlazada')}
              no={t('seguridad.sinEnlazar')}
            />
          }
        />
      </SettingCard>

      <SettingCard titulo={t('seguridad.estado')}>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiCheckCircle className="text-lg text-primary" />
          {t('seguridad.activaDesde', {
            fecha: new Date(perfil.fecha_registro).toLocaleDateString(
              regionActiva(),
              { day: '2-digit', month: 'long', year: 'numeric' }
            ),
          })}
        </div>
      </SettingCard>

      <CerrarCuenta perfil={perfil} />
    </div>
  );
}
