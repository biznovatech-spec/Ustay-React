import { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiUpload, FiX } from 'react-icons/fi';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import './solicitud.css';
import { useTranslation } from 'react-i18next';
import { MdHourglassTop, MdOutlineCancel, MdOutlineVerified } from 'react-icons/md';
import { crearSolicitudPartner, fetchMiSolicitud } from '@/infrastructure/services/partner.service';
import { MAX_FOTO, TIPOS_FOTO, subirDocumento } from '@/infrastructure/services/documento.service';
import { traducirError } from '@/shared/errores';
import { Skeleton, SkeletonArea } from '@/presentation/components/common/skeleton';
import { formatearFecha } from '@/shared/fechas';
import { SettingCard } from './piezas';
import { estiloDe } from './estadoSolicitud';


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


const CARAS = ['dni_frontal', 'dni_trasero'];

function FotoDni({ cara, archivo, cambiar }) {
  const { t } = useTranslation();
  const preview = useRef(null);
  useEffect(() => {
    if (!archivo || !URL.createObjectURL) return;
    const url = URL.createObjectURL(archivo);
    preview.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [archivo]);
  const titulo = t(cara === 'dni_frontal' ? 'partners.front' : 'partners.back');
  return <div className="dni-photo">
    <label>
      <input className="sr-only" aria-label={titulo} type="file" accept="image/jpeg,image/png,image/webp"
        onChange={event => {
          const foto = event.target.files?.[0];
          if (foto) cambiar(foto);
          event.target.value = '';
        }} />
      {archivo ? <img ref={preview} alt="" /> : <FiUpload aria-hidden="true" />}
      <strong>{titulo}</strong>
      <span>{archivo ? t('partners.change') : t('partners.upload')}</span>
      {archivo && <small>{archivo.name}</small>}
    </label>
    {archivo && <button type="button" aria-label={t('partners.remove') + ' · ' + titulo}
      onClick={() => cambiar(null)}><FiX /></button>}
  </div>;
}

export function Solicitud({ consulta, invitado = false, abrirAcceso, validando = false, registrado = false }) {
  const { t } = useTranslation();
  const { datos, cargando, error, recargar, setDatos } = consulta;
  const [campos, editar] = useState({ n_dni: '', telefono: '', direccion: '' });
  const [fotos, adjuntar] = useState({});
  const [aviso, avisar] = useState('');
  const [enviando, enviar] = useState(false);
  const subidas = useRef(new WeakMap());
  const cambiar = clave => e => editar({ ...campos, [clave]: e.target.value });
  function elegir(cara, foto) {
    if (foto && (!TIPOS_FOTO.includes(foto.type) || !foto.size || foto.size > MAX_FOTO)) {
      avisar(t('partners.invalid'));
      return;
    }
    avisar('');
    adjuntar({ ...fotos, [cara]: foto });
  }

  async function confirmar(event) {
    event.preventDefault();
    if (enviando) return;
    if (CARAS.some(cara => !fotos[cara])) return avisar(t('partners.missing'));
    avisar('');
    if (invitado) return abrirAcceso();
    enviar(true);
    try {
      // No subir documentos hasta confirmar. Reutilizar cargas correctas al reintentar.
      const solicitud = { ...campos };
      for (const cara of CARAS) {
        const foto = fotos[cara];
        // cada carga vale para una cara: la misma foto en las dos se sube dos veces
        const previas = subidas.current.get(foto) ?? {};
        if (!previas[cara]) previas[cara] = await subirDocumento(foto, cara);
        subidas.current.set(foto, previas);
        solicitud[cara] = previas[cara];
      }
      const respuesta = await crearSolicitudPartner(solicitud);
      adjuntar({});
      editar({ n_dni: '', telefono: '', direccion: '' });
      setDatos({ ya_es_partner: false, solicitud: respuesta.solicitud || { estado: 'Pendiente' } });
    } catch (fallo) {
      avisar(traducirError(fallo.message) || t('solicitud.errorEnviar'));
    } finally {
      enviar(false);
    }
  }

  if (validando || (!invitado && cargando)) return <SkeletonArea label={t('perfil.cargando')}>
    <div className="grid gap-6 py-4">
      <div className="partner-pair"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
      <Skeleton className="h-16" />
      <div className="partner-pair"><Skeleton className="h-32" /><Skeleton className="h-32" /></div>
      <Skeleton className="h-14" />
    </div>
  </SkeletonArea>;
  if (!invitado && (error || !datos)) return <div className="partner-error" role="alert">
    <p>{t('solicitud.errorCargar')}</p><button onClick={recargar}>{t('partners.retry')}</button>
  </div>;
  const anterior = invitado ? null : datos.solicitud;
  if (!invitado && (datos.ya_es_partner || anterior?.estado === 'Aprobada')) return <>
    <Estado solicitud={{ ...anterior, estado: 'Aprobada' }} />
    <a className="partner-send" href="/IMS">{t('partners.panel')} <FiArrowRight /></a>
  </>;
  if (anterior?.estado === 'Pendiente') return <div role="status"><Estado solicitud={anterior} /></div>;

  return <form className="partner-form" onSubmit={confirmar}>
    {anterior && <Estado solicitud={anterior} />}
    <fieldset disabled={enviando}>
      <div className="partner-pair">
        <label>{t('perfil.dni')}
          <input inputMode="numeric" pattern="[0-9]{8}" maxLength={8} required placeholder="12345678"
            value={campos.n_dni} onChange={cambiar('n_dni')} />
        </label>
        <label>{t('solicitudes.telefono')}
          <input type="tel" autoComplete="tel" required pattern="[+]?[0-9](?: *[0-9]){6,14}" maxLength={24} placeholder="999 888 777"
            value={campos.telefono} onChange={cambiar('telefono')} />
        </label>
      </div>
      <label>{t('partners.address')}
        <input required pattern=".*\S.*" placeholder="Av. Siempre Viva 123, Lince"
          value={campos.direccion} onChange={cambiar('direccion')} />
      </label>
      <div>
        <p>{t('partners.documents')}</p>
        <small>{t('partners.hint')}</small>
        <div className="partner-pair">
          {CARAS.map(cara => <FotoDni key={cara} cara={cara} archivo={fotos[cara]} cambiar={foto => elegir(cara, foto)} />)}
        </div>
      </div>
      {aviso && <p role="alert">{aviso}</p>}
      {(invitado || registrado) && <small role="status">{t(invitado ? 'partners.guest' : 'partners.ready')}</small>}
      <button className="partner-send" type="submit">
        {t(enviando ? 'comun.enviando' : invitado ? 'partners.continue' : 'solicitud.enviar')}
        <FiArrowRight aria-hidden="true" />
      </button>
    </fieldset>
  </form>;
}

export default function RequestPartner() {
  const { t } = useTranslation();
  const consulta = useConsulta(fetchMiSolicitud);
  return <div className="space-y-6">
    <SettingCard titulo={t('solicitud.titulo')} descripcion={t('solicitud.nota')}>
      <Solicitud consulta={consulta} />
    </SettingCard>
    <SettingCard titulo={t('solicitud.requisitos')}>
      <ul className="list-inside list-disc space-y-1 text-sm text-gray-600">
        <li>{t('solicitud.requisito1')}</li>
        <li>{t('solicitud.requisito2')}</li>
        <li>{t('solicitud.requisito3')}</li>
      </ul>
      <a className="underline" href="/legal/partner-terms" target="_blank" rel="noreferrer">{t('partners.terms')}</a>
    </SettingCard>
  </div>;
}
