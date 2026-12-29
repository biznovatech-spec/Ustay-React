import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FcGoogle } from 'react-icons/fc';
import { MdLockOutline, MdOutlineMailOutline, MdOutlineVerified } from 'react-icons/md';
import { changePassword, updateEmail } from '@/infrastructure/services/user.service';
import Alert from '@/presentation/components/common/Alert';
import { ProfileSkeleton } from '@/presentation/components/common/skeleton';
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
  const { t, i18n } = useTranslation();
  const { perfil, cargando, error } = usePerfil();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [claves, setClaves] = useState({ actual: '', nueva: '', repetida: '' });
  const [correoAbierto, setCorreoAbierto] = useState(false);
  const [correoNuevo, setCorreoNuevo] = useState('');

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

  const guardar = async () => {
    if (claves.nueva.length < MINIMO) {
      return setAviso({ mensaje: t('seguridad.corta', { minimo: MINIMO }), tipo: 'error' });
    }
    if (claves.nueva !== claves.repetida) {
      return setAviso({ mensaje: t('seguridad.noCoinciden'), tipo: 'error' });
    }

    setGuardando(true);
    try {
      await changePassword(claves.actual, claves.nueva);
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
      await updateEmail(direccion);
      setAviso({ mensaje: t('seguridad.correoActualizado'), tipo: 'success' });
      setCorreoAbierto(false);
      setCorreoNuevo('');
    } catch (fallo) {
      setAviso({ mensaje: fallo.message || t('seguridad.errorCambiar'), tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-6">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}

      <SettingCard titulo={t('seguridad.titulo')} descripcion={t('seguridad.nota')}>
        <Metodo
          Icono={MdOutlineMailOutline}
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
              onCancelar={() => { setCorreoAbierto(false); setCorreoNuevo(''); }}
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
            </EditForm>
          </div>
        )}

        <Metodo
          Icono={MdLockOutline}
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
          <MdOutlineVerified className="text-lg text-primary" />
          {t('seguridad.activaDesde', {
            fecha: new Date(perfil.fecha_registro).toLocaleDateString(
              i18n.language === 'en' ? 'en-US' : 'es-PE',
              { day: '2-digit', month: 'long', year: 'numeric' }
            ),
          })}
        </div>
      </SettingCard>

      <CerrarCuenta perfil={perfil} />
    </div>
  );
}
