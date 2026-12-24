import { simbolo } from '@/shared/moneda';
import { enlaceWhatsApp } from '@/shared/contacto';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowRight, FiMapPin, FiHeart, FiShare2, FiMaximize, FiLayers, FiHash, FiHome, FiMessageCircle, FiMail } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import MapSelector from '@/presentation/partner/components/MapSelector';
import { Avatar } from '@/presentation/components/common/Avatar';
import { Rating } from '@/presentation/components/common/Rating';
import { buscarServicio, normalizarServicio } from '@/shared/servicios';
import { ROLES } from '@/shared/roles';
import { traducirPeriodo, traducirServicio, traducirTipo } from '@/shared/catalogo';

export const Encabezado = ({ cuarto, esFavorito, onFavorito, onCompartir }) => {
  const { t } = useTranslation();
  const favorito = t(esFavorito ? 'cuartos.enFavoritos' : 'cuartos.anadirFavoritos');
  return <>
    <div className="room-tools">
      {cuarto.destacado && <span>{t('cuartos.destacado')}</span>}
      <button type="button" onClick={onCompartir} aria-label={t('cuartos.compartir')} title={t('cuartos.compartir')}><FiShare2 /></button>
      <button type="button" onClick={onFavorito} aria-label={favorito} title={favorito} aria-pressed={esFavorito}><FiHeart /></button>
    </div>
    <div className="room-caption">
      <h1>{cuarto.nombre || [traducirTipo(cuarto.tipo_cuarto), cuarto.zona].filter(Boolean).join(' · ')}</h1>
      {(cuarto.direccion_propiedad || cuarto.zona) && <a href="#ubicacion"><FiMapPin />{cuarto.direccion_propiedad || cuarto.zona}</a>}
    </div>
  </>;
};

export function Precio({ cuarto }) {
  const { t } = useTranslation();
  const { escribirSobreCuarto } = useChat();
  const { isAuthenticated, usuarioId, user } = useAuth();
  const esMio = usuarioId && cuarto.partner?.usuario_id === usuarioId;
  // un propietario no escribe a otro: el boton se queda a la vista, pero apagado
  const soyPropietario = user?.rol_id === ROLES.PARTNER;
  const periodo = traducirPeriodo(cuarto.periodo);
  const nombresServicios = (cuarto.servicios ?? [])
    .map(({ servicio }) => normalizarServicio(servicio ?? ''))
    .filter(Boolean);
  const servicios = [...new Set(nombresServicios)];
  const visibles = servicios.slice(0, 3);
  const restantes = servicios.length - visibles.length;

  return <div className="room-price">
    <div className="room-price-top">
      <p className="room-rate"><strong>{simbolo(cuarto.moneda)} {Number(cuarto.precio).toLocaleString('es-PE')}</strong>{periodo && <span>/ {periodo}</span>}</p>
      <div className="room-price-status">
        <span className={cuarto.disponibilidad ? 'available' : ''}>{t(cuarto.disponibilidad ? 'cuartos.disponible' : 'cuartos.noDisponible')}</span>
        <a href="#resenas">{cuarto.tiene_resenas !== false && Number(cuarto.valoracion) > 0
          ? <Rating valor={cuarto.valoracion} /> : t('detalle.sinResenas')}</a>
      </div>
    </div>
    {visibles.length > 0 ? (
      <ul className="room-price-summary" aria-label={t('cuartos.servicios')}>
        {visibles.map(servicio => {
          const Icono = buscarServicio(servicio)?.Icono ?? FiHome;
          return <li key={servicio}><Icono aria-hidden="true" />{traducirServicio(servicio)}</li>;
        })}
        {restantes > 0 && <li>
          <a href="#servicios-cuarto" aria-label={t('detalle.masServicios', { count: restantes })}>+{restantes}</a>
        </li>}
      </ul>
    ) : cuarto.tipo_cuarto && <p className="room-price-summary">
      <span><FiHome aria-hidden="true" />{traducirTipo(cuarto.tipo_cuarto)}</span>
    </p>}
    {esMio
      ? <a className="room-cta" href="#propietario">{t('detalle.propietario')} <FiArrowRight /></a>
      : isAuthenticated
        ? <button
            type="button"
            className="room-cta"
            onClick={() => escribirSobreCuarto(cuarto.cuarto_id)}
            disabled={soyPropietario}
            title={soyPropietario ? t('detalle.propietarioNoEscribe') : undefined}
          >
            <FiMessageCircle />{t('detalle.contactarPropietario')}
          </button>
        : <Link className="room-cta" to="/home?acceder=1" state={{ volverA: window.location.pathname }}>
            <FiMessageCircle />{t('detalle.contactarPropietario')}
          </Link>}
    {!esMio && isAuthenticated && soyPropietario &&
      <p className="room-cta-nota">{t('detalle.propietarioNoEscribe')}</p>}
  </div>;
}

export function Propietario({ partner, propiedadId, onContacto }) {
  const location = useLocation();
  const { t } = useTranslation();
  const whatsapp = enlaceWhatsApp(partner?.telefono);
  const nombre = [partner?.nombre, partner?.apellido].filter(Boolean).join(' ');
  return <aside className="room-host" id="propietario">
    <Avatar nombre={partner?.nombre || ''} apellido={partner?.apellido || ''} foto={partner?.foto} tamano="lg" />
    <p>{t('detalle.propietario')}</p>
    <h2>{nombre || t('cuartos.sinEspecificar')}</h2>
    {partner?.uuid && <Link className="room-link" to={'/partner/' + partner.uuid}>{t('detalle.perfil')} <FiArrowRight /></Link>}
    <div className="room-social">
      {partner?.instagram && <a href={partner.instagram} target="_blank" rel="noreferrer">Instagram</a>}
      {partner?.facebook && <a href={partner.facebook} target="_blank" rel="noreferrer">Facebook</a>}
    </div>
    <div className="room-host-contacto">
      {whatsapp && <a href={whatsapp} target="_blank" rel="noreferrer" onClick={() => onContacto?.('whatsapp')}><FaWhatsapp />WhatsApp</a>}
      {partner?.correo_contacto && <a href={'mailto:' + partner.correo_contacto} onClick={() => onContacto?.('correo')}><FiMail />{t('detalle.correo')}</a>}
    </div>
    {propiedadId ? <Link className="room-link" to={'/casa/' + propiedadId}
      state={{ cuarto: location.pathname + location.search }}><FiHome />{t('cuartos.infoCasa')}</Link> :
    <Link className="room-link" to="#informacion-casa" replace
      onClick={event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        document.getElementById('informacion-casa')?.scrollIntoView({ block: 'start' });
      }}><FiHome />{t('cuartos.infoCasa')}</Link>}
  </aside>;
}

export function Specs({ cuarto }) {
  const { t } = useTranslation();
  const valores = [
    [FiHome, 'tipo', traducirTipo(cuarto.tipo_cuarto)],
    [FiMaximize, 'dimensiones', cuarto.dimensiones],
    [FiLayers, 'piso', cuarto.n_piso],
    [FiHash, 'numero', cuarto.n_cuarto],
  ];
  return <dl className="room-specs">{valores.map(([Icono, clave, valor]) =>
    <div key={clave}><dt><Icono />{t('cuartos.' + clave)}</dt><dd>{valor ?? t('cuartos.sinEspecificar')}</dd></div>
  )}</dl>;
}

const Seccion = ({ id, titulo, children }) => <section id={id}><h2>{titulo}</h2>{children}</section>;

export const InformacionAdicional = ({ texto }) => {
  const { t } = useTranslation();
  const lineas = (texto || t('cuartos.sinInformacion')).split('\n');

  return (
    <Seccion titulo={t('cuartos.informacionAdicional')}>
      {lineas.map((linea, i) => (
        <p key={i} className="mb-1">
          {linea}
        </p>
      ))}
    </Seccion>
  );
};

export const Servicios = ({ servicios, children }) => {
  const { t } = useTranslation();

  return (
    <Seccion id="servicios-cuarto" titulo={t('cuartos.servicios')}>
      {servicios?.length ? (
        <div className="room-services">
          {servicios.map((servicio) => {
            const Icono = buscarServicio(servicio.servicio)?.Icono;
            return (
              <div key={servicio.servicio_id} className="flex items-center gap-3">
                {Icono && <Icono className="h-5 w-5 flex-shrink-0" />}
                <p>
                  <span className="font-medium">{traducirServicio(servicio.servicio)}</span>
                   {servicio.modalidad_cobro && <small className="ficha-cobro" data-tipo={servicio.modalidad_cobro}>{t('ficha.' + servicio.modalidad_cobro)}</small>}
                  {servicio.descripcion && servicio.descripcion !== 'Sin descripción' && <small className="block">{servicio.descripcion}</small>}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p>{t('cuartos.sinServicios')}</p>
      )}
      {children}
    </Seccion>
  );
};

export const Ubicacion = ({ latitud, longitud }) => {
  const { t } = useTranslation();

  return (
    <div id="ubicacion">
      <h2 className="mb-4 font-semibold text-secondary">{t('cuartos.ubicacion')}</h2>
      {latitud != null && longitud != null && latitud !== '' && longitud !== '' ? (
        <MapSelector
          selectedCoords={{ lat: parseFloat(latitud), lng: parseFloat(longitud) }}
          readOnly
        />
      ) : (
        <div className="flex h-64 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
          {t('cuartos.sinUbicacion')}
        </div>
      )}
    </div>
  );
};

export const Reglas = ({ reglas }) => {
  const { t } = useTranslation();
  const lista = (reglas || '').split(',').map((r) => r.trim()).filter(Boolean);

  return (
    <Seccion titulo={t('cuartos.reglas')}>
      {lista.length ? (
        <ul className="space-y-2">
          {lista.map((regla) => (
            <li key={regla} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-gray-400" />
              {regla}
            </li>
          ))}
        </ul>
      ) : (
        <p>{t('cuartos.sinReglas')}</p>
      )}
    </Seccion>
  );
};
