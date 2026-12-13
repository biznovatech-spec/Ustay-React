import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MdOutlineBadge,
  MdOutlineCalendarToday,
  MdOutlinePhone,
  MdOutlinePlace,
} from 'react-icons/md';
import { fetchSolicitudes, responderSolicitud } from '@/infrastructure/services/partner.service';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { Avatar } from '@/presentation/components/common/Avatar';
import Paginator from '@/presentation/components/common/Paginator';
import Alert from '@/presentation/components/common/Alert';
import { SettingsSkeleton } from '@/presentation/components/common/skeleton';
import { formatearFecha } from '@/shared/fechas';
import { SettingCard } from './piezas';
import { estiloDe } from './estadoSolicitud';

const ESTADOS = ['Pendiente', 'Aprobada', 'Rechazada'];

// un dato de la solicitud con su icono, para leerla de un vistazo
const Dato = ({ Icono, etiqueta, valor }) => (
  <div className="flex items-start gap-2">
    <Icono className="mt-0.5 shrink-0 text-base text-gray-400" />
    <div className="min-w-0">
      <dt className="text-xs uppercase tracking-wide text-gray-400">{etiqueta}</dt>
      <dd className="truncate text-sm text-secondary">{valor}</dd>
    </div>
  </div>
);

const Documento = ({ url, etiqueta, verTexto, sinFoto }) =>
  url ? (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      title={`${etiqueta} - ${verTexto}`}
      className="group relative overflow-hidden rounded-lg border border-gray-200"
    >
      <img
        src={url}
        alt={etiqueta}
        className="h-20 w-28 object-cover transition-transform group-hover:scale-105"
      />
      <span className="absolute inset-x-0 bottom-0 bg-secondary/70 px-2 py-0.5 text-[11px] text-white">
        {etiqueta}
      </span>
    </a>
  ) : (
    <span className="flex h-20 w-28 items-center justify-center rounded-lg border border-dashed border-gray-300 text-xs text-gray-400">
      {sinFoto}
    </span>
  );

export default function PartnerRequests() {
  const { t } = useTranslation();
  const [estado, setEstado] = useState('Pendiente');
  const [aviso, setAviso] = useState(null);
  const [motivos, setMotivos] = useState({});
  const [respondiendo, setRespondiendo] = useState(0);

  const consultar = useCallback((parametros) => fetchSolicitudes(parametros), []);
  const { datos, paginacion, cargando, irAPagina, recargar } = usePaginado(consultar, {
    porPagina: 6,
    parametros: { estado },
  });

  const responder = async (solicitudId, decision) => {
    const motivo = motivos[solicitudId] || '';
    if (decision === 'Rechazada' && !motivo.trim()) {
      return setAviso({ mensaje: t('solicitudes.motivoFalta'), tipo: 'error' });
    }

    setRespondiendo(solicitudId);
    try {
      await responderSolicitud(solicitudId, decision, motivo);
      setAviso({
        mensaje: t('solicitudes.respondida', { estado: t(`solicitudes.${decision}`) }),
        tipo: 'success',
      });
      setMotivos((previos) => ({ ...previos, [solicitudId]: '' }));
      await recargar();
    } catch (fallo) {
      setAviso({ mensaje: fallo.message || t('solicitudes.errorResponder'), tipo: 'error' });
    } finally {
      setRespondiendo(0);
    }
  };

  const solicitudes = datos?.solicitudes || [];

  return (
    <div className="space-y-6">
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}

      <SettingCard titulo={t('solicitudes.titulo')} descripcion={t('solicitudes.nota')}>
        <div className="mb-5 flex flex-wrap gap-2">
          {ESTADOS.map((opcion) => (
            <button
              key={opcion}
              type="button"
              aria-pressed={estado === opcion}
              onClick={() => setEstado(opcion)}
              className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                estado === opcion
                  ? 'bg-secondary text-white'
                  : 'border border-gray-300 text-gray-600 hover:border-secondary hover:text-secondary'
              }`}
            >
              {t(`solicitudes.${opcion}`)}
            </button>
          ))}
        </div>

        {cargando ? (
          <SettingsSkeleton filas={3} />
        ) : solicitudes.length === 0 ? (
          <p className="py-10 text-center text-gray-500">{t('solicitudes.vacio')}</p>
        ) : (
          <div className="space-y-4">
            {solicitudes.map((solicitud) => (
              <article
                key={solicitud.solicitud_id}
                className="overflow-hidden rounded-xl border border-gray-200 transition-shadow hover:shadow-sm"
              >
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/70 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      nombre={solicitud.nombre}
                      apellido={solicitud.apellido_pa}
                      correo={solicitud.correo_electronico}
                      foto={solicitud.foto}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-secondary">
                        {[solicitud.nombre, solicitud.apellido_pa, solicitud.apellido_ma]
                          .filter(Boolean)
                          .join(' ')}
                      </p>
                      <p className="truncate text-sm text-gray-500">
                        {solicitud.correo_electronico}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${estiloDe(solicitud.estado).chip}`}
                  >
                    {t(`solicitudes.${solicitud.estado}`)}
                  </span>
                </header>

                <div className="space-y-5 px-5 py-4">
                  <dl className="grid gap-4 sm:grid-cols-3">
                    <Dato
                      Icono={MdOutlineBadge}
                      etiqueta={t('solicitudes.dni')}
                      valor={solicitud.n_dni}
                    />
                    <Dato
                      Icono={MdOutlinePhone}
                      etiqueta={t('solicitudes.telefono')}
                      valor={solicitud.telefono}
                    />
                    <Dato
                      Icono={MdOutlineCalendarToday}
                      etiqueta={t('solicitudes.enviada')}
                      valor={formatearFecha(solicitud.fecha_solicitud)}
                    />
                    <div className="sm:col-span-3">
                      <Dato
                        Icono={MdOutlinePlace}
                        etiqueta={t('solicitudes.direccion')}
                        valor={solicitud.direccion}
                      />
                    </div>
                  </dl>

                  <div>
                    <p className="mb-2 text-xs uppercase tracking-wide text-gray-400">
                      {t('solicitudes.documentos')}
                    </p>
                    <div className="flex gap-3">
                      <Documento
                        url={solicitud.dni_frontal}
                        etiqueta={t('perfil.dniFrontal')}
                        verTexto={t('solicitudes.verDocumento')}
                        sinFoto={t('comun.sinFoto')}
                      />
                      <Documento
                        url={solicitud.dni_trasero}
                        etiqueta={t('perfil.dniTrasero')}
                        verTexto={t('solicitudes.verDocumento')}
                        sinFoto={t('comun.sinFoto')}
                      />
                    </div>
                  </div>

                  {solicitud.motivo && (
                    <p
                      className={`rounded-lg border p-3 text-sm ${estiloDe(solicitud.estado).panel}`}
                    >
                      <span className="font-medium">{t('solicitudes.motivo')}</span>{' '}
                      {solicitud.motivo}
                    </p>
                  )}

                  {solicitud.estado === 'Pendiente' && (
                    <div className="space-y-3 border-t border-gray-100 pt-4">
                      <input
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                        value={motivos[solicitud.solicitud_id] || ''}
                        onChange={(evento) =>
                          setMotivos((previos) => ({
                            ...previos,
                            [solicitud.solicitud_id]: evento.target.value,
                          }))
                        }
                        placeholder={t('solicitudes.motivoCampo')}
                      />

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={respondiendo === solicitud.solicitud_id}
                          onClick={() => responder(solicitud.solicitud_id, 'Aprobada')}
                          className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white transition hover:brightness-95 disabled:opacity-60"
                        >
                          {t('solicitudes.aprobar')}
                        </button>
                        <button
                          type="button"
                          disabled={respondiendo === solicitud.solicitud_id}
                          onClick={() => responder(solicitud.solicitud_id, 'Rechazada')}
                          className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-secondary transition hover:bg-gray-50 disabled:opacity-60"
                        >
                          {t('solicitudes.rechazar')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        {paginacion && <Paginator paginacion={paginacion} onPageChange={irAPagina} />}
      </SettingCard>
    </div>
  );
}
