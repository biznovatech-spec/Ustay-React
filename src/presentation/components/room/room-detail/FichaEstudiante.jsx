import { useTranslation } from 'react-i18next';
import { IconoUniversidad } from '@/presentation/assets/icons/marca';
import {
  FiArrowUpRight, FiCalendar, FiCoffee, FiCreditCard, FiDroplet, FiHeart, FiLink, FiMoon, FiPlusCircle, FiShield, FiUsers, FiWifi, FiWind,
} from 'react-icons/fi';
import { simbolo } from '@/shared/moneda';
import { fotoPublica, esMuestra } from '@/shared/fotos';
import './ficha-estudiante.css';
import Recorrido from '@/presentation/components/geo/Recorrido';

function Datos({ filas, titulo, clase = '' }) {
  const { t } = useTranslation();
  const presentes = filas.filter(([, , v]) => v != null && v !== '');
  if (!presentes.length) return null;
  return <div className={'ficha-datos ' + clase}>
    {titulo && <h3>{t('ficha.' + titulo)}</h3>}
    <dl>{presentes.map(([Icono, clave, valor]) =>
      <div key={clave}>
        <dt><Icono aria-hidden />{t('ficha.' + clave)}</dt>
        <dd>{typeof valor === 'boolean' ? t(valor ? 'ficha.si' : 'ficha.no') : valor}</dd>
      </div>
    )}</dl>
  </div>;
}

export function Espacio({ cuarto: c }) {
  const { t } = useTranslation();
  return <Datos clase="ficha-espacio" filas={[
    [FiUsers, 'capacidad', c.capacidad_personas && t('ficha.personas', { count: Number(c.capacidad_personas) })],
    [FiDroplet, 'bano', c.tipo_bano && t('ficha.' + c.tipo_bano)],
  ]} />;
}

export function Condiciones({ cuarto: c }) {
  const { t, i18n } = useTranslation();
  const monto = v => v == null ? null : simbolo(c.moneda) + ' ' + Number(v).toLocaleString(i18n.language);
  if (!c.momento_pago && c.garantia_monto == null && c.adelanto_monto == null) return null;
  return <section>
    <h2>{t('ficha.pagos')}</h2>
    <Datos clase="ficha-pago" filas={[
      [FiCalendar, 'cuando', c.momento_pago && t('ficha.' + c.momento_pago)],
      [FiShield, 'garantia', monto(c.garantia_monto)],
      [FiCreditCard, 'adelanto', monto(c.adelanto_monto)],
    ]} />
    {Number(c.adelanto_monto) > 0 && <small>{t('ficha.aclaracion')}</small>}
  </section>;
}

export function Conexion({ cuarto: c }) {
  const { t } = useTranslation();
  return <Datos clase="ficha-red" titulo="internet" filas={[
    [FiWifi, 'wifi', c.wifi_tipo && t('ficha.' + c.wifi_tipo)],
    [FiLink, 'cable', c.internet_cable],
    [FiPlusCircle, 'propio', c.permite_internet_propio],
  ]} />;
}

export function Casa({ casa: c }) {
  const { t } = useTranslation();
  const fotos = (c.fotos_casa || []).filter(f => f && !esMuestra(f));
  return <>
    {fotos.length > 0 && <div className="ficha-fotos">{fotos.map((url, i) =>
      <img key={i} src={fotoPublica(url, c.propiedad_id, i)} loading="lazy"
        alt={t('ficha.fotoCasa', { numero: i + 1 })} />)}</div>}
    <Datos titulo="convivencia" filas={[
      [FiDroplet, 'banos', c.cantidad_banos_compartidos],
      [FiCoffee, 'cocina', c.cocina_compartida],
      [FiUsers, 'visitas', c.permite_visitas],
      [FiHeart, 'mascotas', c.permite_mascotas],
      [FiWind, 'fumar', c.permite_fumar],
      [FiMoon, 'silencio', c.silencio_desde && c.silencio_hasta &&
        c.silencio_desde.slice(0,5) + ' – ' + c.silencio_hasta.slice(0,5)],
    ]} />
  </>;
}

export function Campus({ casa }) {
  const { t, i18n } = useTranslation();
  if (!casa.sedes?.length) return null;
  return <section className="ficha-campus">
    <h2>{t('ficha.campus')}</h2>
    <p>{t('ficha.distancia')}</p>
    {casa.sedes.map(s => <a key={s.sigla + s.sede} target="_blank" rel="noopener noreferrer"
      href={`https://www.google.com/maps/dir/?api=1&origin=${casa.latitud},${casa.longitud}&destination=${s.latitud},${s.longitud}&travelmode=walking`}>
      <IconoUniversidad aria-hidden />
      <span><strong>{s.sigla} · {s.sede}</strong><small>{s.universidad}{s.rango_metros ? " · "+t("geo.rango"+s.rango_metros) : ""}</small></span>
      <b>{s.metros < 1000 ? s.metros + ' m' : (s.metros/1000).toLocaleString(i18n.language, { maximumFractionDigits: 1 }) + ' km'}</b>
      <span>{t('ficha.ruta')} <FiArrowUpRight aria-hidden /></span>
    </a>)}
    <Recorrido casa={casa} />
  </section>;
}
