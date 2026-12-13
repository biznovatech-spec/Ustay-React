import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchNotificaciones, updateNotificaciones } from '@/infrastructure/services/user.service';
import Alert from '@/presentation/components/common/Alert';
import { SettingsSkeleton } from '@/presentation/components/common/skeleton';
import { SettingCard, Toggle } from './piezas';

const AVISOS = ['novedades', 'favoritos', 'promociones', 'resumen'];

export default function NotificationsProfile() {
  const { t } = useTranslation();
  const [preferencias, setPreferencias] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState('');
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    fetchNotificaciones()
      .then((datos) => setPreferencias(datos.preferencias))
      .catch(() => setAviso({ mensaje: t('notificaciones.errorCargar'), tipo: 'error' }))
      .finally(() => setCargando(false));
  }, []);

  // cada interruptor se guarda solo: no hay boton de guardar que olvidar
  const alternar = async (clave, valor) => {
    const anterior = preferencias;
    setPreferencias({ ...preferencias, [clave]: valor });
    setGuardando(clave);

    try {
      const datos = await updateNotificaciones({ [clave]: valor });
      setPreferencias(datos.preferencias);
    } catch (fallo) {
      setPreferencias(anterior);
      setAviso({ mensaje: fallo.message || t('comun.errorGuardar'), tipo: 'error' });
    } finally {
      setGuardando('');
    }
  };

  if (cargando) return <SettingsSkeleton />;
  if (!preferencias) {
    return <p className="text-center text-red-500">{t('notificaciones.errorCargarLargo')}</p>;
  }

  return (
    <div className="space-y-6">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}

      <SettingCard titulo={t('notificaciones.titulo')} descripcion={t('notificaciones.nota')}>
        {AVISOS.map((clave) => (
          <Toggle
            key={clave}
            etiqueta={t(`notificaciones.${clave}`)}
            descripcion={t(`notificaciones.${clave}Nota`)}
            activo={Boolean(preferencias[clave])}
            deshabilitado={guardando === clave}
            onChange={(valor) => alternar(clave, valor)}
          />
        ))}
      </SettingCard>

      <p className="text-sm text-gray-500">{t('notificaciones.seguridadSiempre')}</p>
    </div>
  );
}
