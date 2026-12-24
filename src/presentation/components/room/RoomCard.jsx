import { simbolo } from '@/shared/moneda';
import { FiArrowUpRight } from 'react-icons/fi';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PiTag, PiLightning, PiDrop, PiWifiHigh, PiLock, PiFlame, PiBroom, PiCar } from 'react-icons/pi';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { traducirPeriodo, traducirServicio, traducirTipo } from '@/shared/catalogo';
import { SERVICIOS, normalizarServicio } from '@/shared/servicios';
import { primeraFoto, segundaFoto } from '@/shared/fotos';
import { Avatar } from '@/presentation/components/common/Avatar';
import { Rating } from '@/presentation/components/common/Rating';
import { useFavorites } from '@/presentation/contexts/FavoritesContext';
import { CAPAS } from '@/shared/capas';

const iconosPortada = {
  luz: PiLightning,
  agua: PiDrop,
  wifi: PiWifiHigh,
  seguridad: PiLock,
  calefaccion: PiFlame,
  limpieza: PiBroom,
  garage: PiCar,
};

const entero = (precio) => Math.round(Number(precio) || 0);

const ServicioRedondo = ({ id, Icono }) => (
  <span
    title={traducirServicio(id)}
    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500"
  >
    <Icono className="h-4 w-4" />
  </span>
);

// los servicios que trae el cuarto, en el orden fijo del catalogo
const serviciosDe = (cuarto) => {
  const presentes = new Set(
    (cuarto.servicios || []).map((s) => normalizarServicio(s.servicio || s))
  );
  return SERVICIOS.filter(({ id }) => presentes.has(id));
};

// la misma tarjeta en dos formas: en reja para el buscador, en fila para las listas
export const RoomCard = ({ cuarto, variante = 'reja', onFavorito, muestra }) => {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const { esFavorito, alternar } = useFavorites();

  const guardado = esFavorito(cuarto.cuarto_id);
  const servicios = serviciosDe(cuarto);
  // el circulo de la esquina adelanta otra foto del cuarto, no la cara del partner
  const adelanto = segundaFoto(cuarto);
  const enFila = variante === 'fila';

  const abrir = () => navegar(rutaCuarto(cuarto));

  const marcar = async (evento) => {
    evento.stopPropagation();
    const resultado = await alternar(cuarto.cuarto_id);
    onFavorito?.(resultado);
  };

  const fotoPrincipal = primeraFoto(cuarto);
  const ejemplo = muestra && fotoPrincipal.startsWith('https://picsum.photos/seed/ustay-');
  const imagen = ejemplo ? '/home/' + muestra + '.webp' : fotoPrincipal;

  if (variante === 'explorar') {
    // un cuarto guardado que dejo de publicarse se sigue viendo, pero ya no abre
    const cerrado = cuarto.publico === false;
    const Marco = cerrado ? 'div' : Link;
    return (
      <article className="explore-card" data-cerrado={cerrado || undefined}>
        <Marco {...(cerrado ? {} : { to: rutaCuarto(cuarto) })}>
          <div className="explore-photo">
            <img src={imagen} loading="lazy" alt="" />
            {cerrado ? <b>{t('favoritos.noDisponible')}</b> : cuarto.destacado && <b>{t('cuartos.destacado')}</b>}
            {ejemplo && <small>{t('portada.example')}</small>}
          </div>
          <div className="explore-info">
            <span>{[cuarto.zona, traducirTipo(cuarto.tipo_cuarto)].filter(Boolean).join(' · ')}</span>
            <h3>{cuarto.nombre || traducirTipo(cuarto.tipo_cuarto)}</h3>
            <div><strong>{simbolo(cuarto.moneda)} {entero(cuarto.precio)}</strong> / {traducirPeriodo(cuarto.periodo)}
              <Rating valor={cuarto.valoracion} className="ml-2" />
            </div>
            {servicios.length > 0 && <div className="explore-services">
              {servicios.map(({ id, Icono }) => (
                <span key={id} title={traducirServicio(id)}><Icono aria-label={traducirServicio(id)} /></span>
              ))}
            </div>}
            {!cerrado && <FiArrowUpRight aria-hidden />}
          </div>
        </Marco>
        <button onClick={marcar} aria-pressed={guardado}
          aria-label={t(guardado ? 'cuartos.quitarFavorito' : 'cuartos.guardarFavorito')}>
          {guardado ? <FaHeart /> : <FaRegHeart />}
        </button>
      </article>
    );
  }

  if (variante === 'portada') {
    return (
      <article className="stay-card">
        <Link to={rutaCuarto(cuarto)}>
          <img src={imagen} alt="" loading="lazy" />
          <h3>{cuarto.zona || cuarto.nombre || traducirTipo(cuarto.tipo_cuarto)}</h3>
          <div className="stay-card-meta">
            <span className="stay-card-rate">
              <PiTag aria-hidden="true" />
              <strong>{simbolo(cuarto.moneda)} {entero(cuarto.precio)}</strong>
              / {traducirPeriodo(cuarto.periodo)}
            </span>
            {servicios.slice(0, 3).map(({ id, Icono }) => {
              const IconoServicio = iconosPortada[id] || Icono;
              return <span key={id}><IconoServicio aria-hidden="true" />{traducirServicio(id)}</span>;
            })}
          </div>
          <div className="stay-card-detail">
            <span>{cuarto.nombre}</span>

            {ejemplo && <small>{t('portada.example')}</small>}
          </div>
        </Link>
        <button onClick={marcar} aria-pressed={guardado}
          aria-label={t(guardado ? 'cuartos.quitarFavorito' : 'cuartos.guardarFavorito')}>
          {guardado ? <FaHeart/> : <FaRegHeart/>}
        </button>
      </article>
    );
  }

  const foto = (
    <div className={`relative overflow-hidden ${enFila ? 'h-48 w-1/3 min-w-44' : 'h-60'}`}>
      <img
        src={imagen}
        alt={cuarto.nombre || traducirTipo(cuarto.tipo_cuarto)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

      <button
        type="button"
        onClick={marcar}
        aria-pressed={guardado}
        aria-label={t(guardado ? 'cuartos.quitarFavorito' : 'cuartos.guardarFavorito')}
        className={`absolute top-4 left-4 ${CAPAS.tarjeta} flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-md transition hover:bg-white`}
      >
        {guardado ? (
          <FaHeart className="h-4 w-4 text-primary" />
        ) : (
          <FaRegHeart className="h-4 w-4 text-secondary" />
        )}
      </button>

      <div className="absolute bottom-4 left-4 flex items-baseline gap-0.5 text-white drop-shadow-md">
        <span className="text-sm">{simbolo(cuarto.moneda)}</span>
        <span className="text-3xl font-medium leading-none">{entero(cuarto.precio)}</span>
        <span className="text-sm">/{traducirPeriodo(cuarto.periodo)}</span>
      </div>

      {ejemplo ? (
        <small className="absolute right-3 top-3 rounded bg-black/60 px-2 py-1 text-white">{t('portada.example')}</small>
      ) : adelanto ? (
        <img
          src={adelanto}
          alt=""
          className="absolute right-4 bottom-4 h-12 w-12 rounded-full object-cover shadow-md ring-2 ring-white"
        />
      ) : (
        <Avatar
          nombre={cuarto.partner?.nombre}
          apellido={cuarto.partner?.apellido}
          foto={cuarto.partner?.foto}
          tamano="md"
          className="absolute right-4 bottom-4 shadow-md ring-2 ring-white"
        />
      )}
    </div>
  );

  const cuerpo = (
    <div className={`flex flex-1 flex-col p-5 ${enFila ? 'w-2/3' : ''}`}>
      <div className="mb-3 min-h-6">
        {cuarto.destacado && (
          <span className="rounded bg-primary px-3 py-1 text-xs font-bold tracking-wide text-white">
            {t('cuartos.destacado')}
          </span>
        )}
      </div>

      <h3 className="line-clamp-2 min-h-14 text-lg font-semibold text-secondary">
        {cuarto.nombre || traducirTipo(cuarto.tipo_cuarto)}
      </h3>
      <p className="text-gray-500">{traducirTipo(cuarto.tipo_cuarto)}</p>
      {enFila && <p className="text-sm text-gray-400">{cuarto.direccion_propiedad}</p>}

      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <Rating valor={cuarto.valoracion} className="font-medium text-secondary" />
        <div className="flex gap-2">
          {servicios.map(({ id, Icono }) => (
            <ServicioRedondo key={id} id={id} Icono={Icono} />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <article
      data-room-row={enFila ? rutaCuarto(cuarto) : undefined}
      onClick={abrir}
      className={`flex h-full cursor-pointer overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-lg ${
        enFila ? 'flex-row' : 'flex-col'
      }`}
    >
      {foto}
      {cuerpo}
    </article>
  );
};

export default RoomCard;
