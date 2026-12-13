import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IoLocationSharp } from 'react-icons/io5';
import { PiHouseLineLight } from 'react-icons/pi';
import { MdOutlinePhone } from 'react-icons/md';
import { CiAt } from 'react-icons/ci';
import { FaHeart, FaRegHeart, FaShareAlt, FaWhatsapp } from 'react-icons/fa';
import MapSelector from '@/presentation/partner/components/MapSelector';
import { Avatar } from '@/presentation/components/common/Avatar';
import { Rating } from '@/presentation/components/common/Rating';
import { EstrellasEditables } from '@/presentation/components/common/EstrellasEditables';
import { buscarServicio } from '@/shared/servicios';
import { traducirPeriodo, traducirServicio, traducirTipo } from '@/shared/catalogo';

const SPECS = [
  { clave: 'tipo', valor: (c) => traducirTipo(c.tipo_cuarto) },
  { clave: 'dimensiones', valor: (c) => c.dimensiones },
  { clave: 'piso', valor: (c) => c.n_piso },
  { clave: 'numero', valor: (c) => c.n_cuarto },
];

// titulo a la izquierda y contenido a la derecha, el patron de todas las fichas
const Seccion = ({ titulo, children }) => (
  <section className="mb-3 flex flex-col gap-4 rounded-lg bg-white p-6 sm:flex-row">
    <div className="flex gap-6 sm:w-44 sm:flex-shrink-0">
      <h2 className="font-semibold text-secondary">{titulo}</h2>
      <span className="hidden w-px self-stretch bg-gray-200 sm:block" />
    </div>
    <div className="w-full text-sm text-gray-600">{children}</div>
  </section>
);

export const Encabezado = ({ cuarto }) => {
  const { t } = useTranslation();
  const titulo = cuarto.nombre || `${traducirTipo(cuarto.tipo_cuarto)} · ${cuarto.direccion_propiedad}`;

  return (
    <div className="mb-3 rounded-lg bg-white p-6">
      <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <Link to="/home" className="text-primary hover:underline">
          {t('cuartos.inicio')}
        </Link>
        <span className="text-gray-400">/</span>
        <Link to="/room" className="text-primary hover:underline">
          {t('cuartos.cuarto')}
        </Link>
        <span className="text-gray-400">/</span>
        <span className="text-gray-500">{titulo}</span>
      </nav>

      <h1 className="mb-3 text-2xl font-semibold text-secondary">{titulo}</h1>

      <div className="flex flex-wrap items-center justify-between gap-2 text-gray-500">
        <span className="flex items-center gap-1">
          <IoLocationSharp className="h-4 w-4" />
          {cuarto.direccion_propiedad}
        </span>
        <Rating valor={cuarto.valoracion} />
      </div>

      <hr className="my-4 border-gray-200" />
      <p className="text-sm text-gray-500">{cuarto.descripcion}</p>
    </div>
  );
};

export const Specs = ({ cuarto }) => {
  const { t } = useTranslation();

  return (
    <div className="mb-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {SPECS.map(({ clave, valor }) => (
        <div key={clave} className="rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-gray-500">{t(`cuartos.${clave}`)}</p>
          <p className="font-semibold text-secondary">
            {valor(cuarto) || t('cuartos.sinEspecificar')}
          </p>
        </div>
      ))}
    </div>
  );
};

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

export const Servicios = ({ servicios }) => {
  const { t } = useTranslation();

  return (
    <Seccion titulo={t('cuartos.servicios')}>
      {servicios?.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {servicios.map((servicio) => {
            const Icono = buscarServicio(servicio.servicio)?.Icono;
            return (
              <div key={servicio.servicio_id} className="flex items-start gap-2">
                {Icono && <Icono className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500" />}
                <p>
                  <span className="text-gray-500">{traducirServicio(servicio.servicio)}: </span>
                  <span className="font-semibold text-secondary">
                    {servicio.descripcion || t('cuartos.sinDescripcion')}
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p>{t('cuartos.sinServicios')}</p>
      )}
    </Seccion>
  );
};

export const Ubicacion = ({ latitud, longitud }) => {
  const { t } = useTranslation();

  return (
    <div className="mb-3 rounded-lg bg-white p-6">
      <h2 className="mb-4 font-semibold text-secondary">{t('cuartos.ubicacion')}</h2>
      {latitud && longitud ? (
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

const BotonPanel = ({ onClick, children, Icono }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex w-full items-center justify-center gap-2 border border-white/40 px-4 py-2 text-white transition hover:bg-white/10"
  >
    <Icono className="h-4 w-4" />
    {children}
  </button>
);

export const PanelPrecio = ({ cuarto, esFavorito, onFavorito, onCompartir, resena, onResena }) => {
  const { t } = useTranslation();
  const telefono = (cuarto.partner?.telefono || '').replace(/\D/g, '');

  return (
    <aside className="h-fit w-full overflow-hidden rounded-lg bg-white shadow-sm lg:w-80 lg:flex-shrink-0">
      <div className="bg-secondary p-5">
        <p className="text-3xl font-normal text-white">
          <span className="text-lg">S/ </span>
          {cuarto.precio}
          <span className="text-lg">/{traducirPeriodo(cuarto.periodo)}</span>
        </p>

        <div className="my-3 flex flex-wrap gap-2 text-xs">
          <span
            className={`rounded px-2 py-1 font-medium text-white ${
              cuarto.disponibilidad ? 'bg-emerald-600' : 'bg-gray-500'
            }`}
          >
            {t(cuarto.disponibilidad ? 'cuartos.disponible' : 'cuartos.noDisponible')}
          </span>
          {cuarto.destacado && (
            <span className="rounded bg-primary px-2 py-1 font-medium text-white">
              {t('cuartos.destacado')}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <BotonPanel onClick={onFavorito} Icono={esFavorito ? FaHeart : FaRegHeart}>
            {t(esFavorito ? 'cuartos.enFavoritos' : 'cuartos.anadirFavoritos')}
          </BotonPanel>
          <BotonPanel onClick={onCompartir} Icono={FaShareAlt}>
            {t('cuartos.compartir')}
          </BotonPanel>
        </div>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-center gap-2">
          <Avatar
            nombre={cuarto.partner?.nombre}
            apellido={cuarto.partner?.apellido}
            foto={cuarto.partner?.foto}
            tamano="sm"
          />
          <div>
            <p className="text-sm font-medium text-secondary">
              {[cuarto.partner?.nombre, cuarto.partner?.apellido].filter(Boolean).join(' ')}
            </p>
            <p className="text-xs text-gray-500">
              Partner <span className="text-primary">{t('cuartos.verificado')}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded border border-gray-300 p-2 text-sm text-gray-600 transition hover:border-gray-400"
        >
          <PiHouseLineLight className="h-4 w-4" />
          {t('cuartos.infoCasa')}
        </button>
      </div>

      <div className="flex items-center justify-center gap-6 bg-gray-50 p-4 text-gray-500">
        <a href={`tel:${cuarto.partner?.telefono || ''}`} aria-label={t('cuartos.llamar')}>
          <MdOutlinePhone className="h-5 w-5 transition hover:text-secondary" />
        </a>
        <a
          href={`https://wa.me/${telefono}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
        >
          <FaWhatsapp className="h-5 w-5 transition hover:text-secondary" />
        </a>
        <a href={`mailto:${cuarto.partner?.correo || ''}`} aria-label={t('cuartos.correo')}>
          <CiAt className="h-5 w-5 transition hover:text-secondary" />
        </a>
      </div>

      <div className="flex items-center justify-between gap-4 p-5">
        <span className="text-sm text-secondary">{t('cuartos.tuResena')}</span>
        <EstrellasEditables valor={resena} onCambio={onResena} />
      </div>
    </aside>
  );
};
