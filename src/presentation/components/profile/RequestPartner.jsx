import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdHourglassTop, MdOutlineCancel, MdOutlineVerified } from 'react-icons/md';
import { crearSolicitudPartner, fetchMiSolicitud } from '@/infrastructure/services/partner.service';
import { subirImagen } from '@/infrastructure/cloudinary/upload';
import Alert from '@/presentation/components/common/Alert';
import { ProfileSkeleton } from '@/presentation/components/common/skeleton';
import { formatearFecha } from '@/shared/fechas';
import { SettingCard } from './piezas';
import { estiloDe } from './estadoSolicitud';

const campo = 'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none';

const VACIA = { n_dni: '', direccion: '', telefono: '', dni_frontal: '', dni_trasero: '' };

const ICONOS = {
  Pendiente: MdHourglassTop,
  Aprobada: MdOutlineVerified,
  Rechazada: MdOutlineCancel,
};

const CLAVES = { Pendiente: 'pendiente', Aprobada: 'aprobada', Rechazada: 'rechazada' };

const Estado = ({ solicitud }) => {
  const { t } = useTranslation();
  const estado = solicitud.estado in ICONOS ? solicitud.estado : 'Pendiente';
  const Icono = ICONOS[estado];
  const clave = CLAVES[estado];

  return (
    <div className={`flex items-start gap-3 rounded-lg border p-4 ${estiloDe(estado).panel}`}>
      <Icono className="mt-0.5 shrink-0 text-xl text-primary" />
      <div>
        <p className="font-medium">{t(`solicitud.${clave}Titulo`)}</p>
        <p className="mt-0.5 text-sm text-gray-600">{t(`solicitud.${clave}Texto`)}</p>
        {solicitud.fecha_solicitud && (
          <p className="mt-2 text-xs text-gray-500">
            {t('solicitud.enviadaEl', { fecha: formatearFecha(solicitud.fecha_solicitud) })}
          </p>
        )}
        {solicitud.motivo && (
          <p className="mt-2 text-sm">
            <span className="font-medium">{t('solicitud.motivo')}</span> {solicitud.motivo}
          </p>
        )}
      </div>
    </div>
  );
};

const SubirDni = ({ etiqueta, url, subiendo, onSubir, textos }) => (
  <div>
    <p className="mb-1 text-sm font-medium text-gray-700">{etiqueta}</p>
    <label className="flex cursor-pointer items-center gap-4 rounded-lg border-2 border-dashed border-gray-300 p-3 hover:bg-gray-50">
      {url ? (
        <img src={url} alt={etiqueta} className="h-16 w-24 rounded object-cover" />
      ) : (
        <span className="flex h-16 w-24 items-center justify-center rounded bg-gray-100 text-xs text-gray-400">
          {textos.sinFoto}
        </span>
      )}
      <span className="text-sm text-primary">
        {subiendo ? textos.subiendo : url ? textos.cambiar : textos.elegir}
      </span>
      <input
        type="file"
        accept="image/*"
        className="hidden"
        disabled={subiendo}
        onChange={(evento) => evento.target.files?.[0] && onSubir(evento.target.files[0])}
      />
    </label>
  </div>
);

export default function RequestPartner() {
  const { t } = useTranslation();
  const [estado, setEstado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [formulario, setFormulario] = useState(VACIA);
  const [subiendo, setSubiendo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const cargar = () =>
    fetchMiSolicitud()
      .then(setEstado)
      .catch(() => setAviso({ mensaje: t('solicitud.errorCargar'), tipo: 'error' }))
      .finally(() => setCargando(false));

  useEffect(() => {
    cargar();
  }, []);

  const cambiar = (clave) => (evento) =>
    setFormulario((previo) => ({ ...previo, [clave]: evento.target.value }));

  const subir = async (archivo, clave) => {
    setSubiendo(clave);
    try {
      const url = await subirImagen(archivo);
      setFormulario((previo) => ({ ...previo, [clave]: url }));
    } catch (fallo) {
      setAviso({ mensaje: fallo.message || t('comun.errorImagen'), tipo: 'error' });
    } finally {
      setSubiendo('');
    }
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    try {
      await crearSolicitudPartner(formulario);
      setFormulario(VACIA);
      setAviso({ mensaje: t('solicitud.enviada'), tipo: 'success' });
      await cargar();
    } catch (fallo) {
      setAviso({ mensaje: fallo.message || t('solicitud.errorEnviar'), tipo: 'error' });
    } finally {
      setEnviando(false);
    }
  };

  if (cargando) return <ProfileSkeleton filas={5} />;

  const solicitud = estado?.solicitud;
  const enRevision = solicitud?.estado === 'Pendiente';
  const puedeEnviar = !estado?.ya_es_partner && !enRevision;
  const textosFoto = {
    sinFoto: t('comun.sinFoto'),
    subiendo: t('comun.subiendo'),
    cambiar: t('comun.cambiarFoto'),
    elegir: t('comun.elegirFoto'),
  };

  return (
    <div className="space-y-6">
{import.meta.env.DEV && <div className="my-3 flex flex-wrap gap-3 text-xs font-semibold underline"><a href="/legal/partner-terms" target="_blank" rel="noreferrer">Condiciones para Partners · Borrador</a></div>}
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}

      <SettingCard titulo={t('solicitud.titulo')} descripcion={t('solicitud.nota')}>
        {estado?.ya_es_partner ? (
          <Estado solicitud={{ estado: 'Aprobada', fecha_solicitud: solicitud?.fecha_solicitud }} />
        ) : (
          <>
            {solicitud && <Estado solicitud={solicitud} />}

            {puedeEnviar && (
              <form onSubmit={enviar} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-gray-700">
                      {t('perfil.dni')}
                    </span>
                    <input
                      className={campo}
                      value={formulario.n_dni}
                      onChange={cambiar('n_dni')}
                      placeholder="12345678"
                      maxLength={8}
                      required
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-gray-700">
                      {t('solicitudes.telefono')}
                    </span>
                    <input
                      className={campo}
                      value={formulario.telefono}
                      onChange={cambiar('telefono')}
                      placeholder="999 888 777"
                      required
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-gray-700">
                    {t('perfil.direccion')}
                  </span>
                  <input
                    className={campo}
                    value={formulario.direccion}
                    onChange={cambiar('direccion')}
                    placeholder="Av. Siempre Viva 123, Lince"
                    required
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <SubirDni
                    etiqueta={t('perfil.dniFrontal')}
                    url={formulario.dni_frontal}
                    textos={textosFoto}
                    subiendo={subiendo === 'dni_frontal'}
                    onSubir={(archivo) => subir(archivo, 'dni_frontal')}
                  />
                  <SubirDni
                    etiqueta={t('perfil.dniTrasero')}
                    url={formulario.dni_trasero}
                    textos={textosFoto}
                    subiendo={subiendo === 'dni_trasero'}
                    onSubir={(archivo) => subir(archivo, 'dni_trasero')}
                  />
                </div>

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full rounded-lg bg-secondary py-2.5 font-medium text-white hover:brightness-110 disabled:opacity-60 sm:w-auto sm:px-8"
                >
                  {enviando ? t('comun.enviando') : t('solicitud.enviar')}
                </button>
              </form>
            )}
          </>
        )}
      </SettingCard>

      <SettingCard titulo={t('solicitud.requisitos')}>
        <ul className="list-inside list-disc space-y-1 text-sm text-gray-600">
          <li>{t('solicitud.requisito1')}</li>
          <li>{t('solicitud.requisito2')}</li>
          <li>{t('solicitud.requisito3')}</li>
        </ul>
      </SettingCard>
    </div>
  );
}
