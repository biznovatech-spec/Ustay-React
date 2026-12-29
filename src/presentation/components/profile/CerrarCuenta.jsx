import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdOutlineDeleteOutline } from 'react-icons/md';
import { darDeBajaCuenta } from '@/infrastructure/services/user.service';
import { useAuth } from '@/presentation/contexts/AuthContext';
import Alert from '@/presentation/components/common/Alert';
import { SettingCard, EditForm } from './piezas';

// Cerrar la cuenta no se deshace, asi que va en dos pasos: primero se pide, y solo
// entonces aparece el campo donde se confirma quien es. El token no basta.
export default function CerrarCuenta({ perfil }) {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [valor, setValor] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const conClave = Boolean(perfil?.tiene_contrasena);

  const cerrar = () => {
    setAbierto(false);
    setValor('');
  };

  const confirmar = async () => {
    setEnviando(true);
    try {
      await darDeBajaCuenta(conClave ? { contrasena: valor } : { correo: valor });
      logout();
      window.location.assign('/');
    } catch (error) {
      setAviso({ mensaje: error.message || t('baja.error'), tipo: 'error' });
      setEnviando(false);
    }
  };

  return (
    <SettingCard titulo={t('baja.titulo')}>
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}

      <div className="profile-row flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <MdOutlineDeleteOutline className="profile-icono" />
          <div>
            <p className="profile-value">{t('baja.que')}</p>
            <p className="profile-label">{t('baja.detalle')}</p>
          </div>
        </div>
        {!abierto && (
          <button type="button" onClick={() => setAbierto(true)} className="profile-action">
            {t('baja.pedir')}
          </button>
        )}
      </div>

      {abierto && (
        <div className="pt-4">
          <p className="profile-label pb-3">
            {conClave ? t('baja.pideClave') : t('baja.pideCorreo')}
          </p>
          <EditForm
            guardando={enviando}
            onGuardar={confirmar}
            onCancelar={cerrar}
            textoGuardar={t('baja.confirmar')}
          >
            <input
              className="profile-field"
              type={conClave ? 'password' : 'email'}
              value={valor}
              onChange={(evento) => setValor(evento.target.value)}
              placeholder={conClave ? t('baja.tuClave') : t('baja.tuCorreo')}
              autoFocus
            />
          </EditForm>
        </div>
      )}
    </SettingCard>
  );
}
