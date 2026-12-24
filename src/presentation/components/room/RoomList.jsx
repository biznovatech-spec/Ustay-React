import { muestraDe } from '@/shared/fotos';
import { SERVICIOS } from '@/shared/servicios';
import { ChoiceField } from '@/presentation/components/common/ChoiceField';
import { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { FiMapPin } from 'react-icons/fi';
const MapaCatalogo=lazy(()=>import('@/presentation/components/geo/MapaCatalogo'));
import { FiSearch, FiChevronLeft, FiChevronRight, FiX, FiCheck } from 'react-icons/fi';
import { PiSquaresFour, PiBed, PiUsers, PiBuildings, PiHouse, PiArmchair } from 'react-icons/pi';
import { traducirTipo, traducirPeriodo, traducirServicio } from '@/shared/catalogo';
import './explore.css';
import { useTranslation } from 'react-i18next';
import { MdCompare, MdOutlineGridView, MdOutlineMenu, MdTune } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { RoomCard } from './RoomCard';
import { RoomFilters } from './RoomFilters/RoomFilters';
import { ORDENES, useListadoCuartos } from './room-list/useListadoCuartos';
import { Paginator } from '@/presentation/components/common/Paginator';
import { CAPAS } from '@/shared/capas';

const POR_PAGINA = 24;

const VISTAS = [
  { clave: 'reja', Icono: MdOutlineGridView },
  { clave: 'fila', Icono: MdOutlineMenu },
];

const RoomList = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    cuartos,
    paginacion,
    cargando,
    error, recargar, limpiar,
    irAPagina,
    filtros,
    aplicarFiltros,
    orden,
    cambiarOrden,
    texto,
    setTexto,
    opciones,
  } = useListadoCuartos(POR_PAGINA);

  const [vista, setVista] = useState('reja');
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const resultados = useRef(null);
  const [modoComparar, setModoComparar] = useState(false);
  const [seleccionados, setSeleccionados] = useState([]);

  const alternarSeleccion = (id) => {
    setSeleccionados((previos) => {
      if (previos.includes(id)) return previos.filter((actual) => actual !== id);
      return previos.length < 2 ? [...previos, id] : previos;
    });
  };

  const comparar = () => {
    if (!modoComparar) {
      setModoComparar(true);
      setSeleccionados([]);
      return;
    }
    if (seleccionados.length === 2) navigate(`/room/compare?ids=${seleccionados.join(',')}`);
  };

  const filtrado = !!(filtros.universidadId || filtros.sedeId || filtros.distanciaMax || filtros.minutosMax || texto.trim() || filtros.tipo || filtros.periodo || filtros.zonas.length ||
    filtros.precio || filtros.valoraciones.length || filtros.servicios.length);
  const agrupar = !filtrado && !orden.orden && vista === 'reja';
  const grupos = agrupar ? Object.groupBy(cuartos, c => c.tipo_cuarto || '') : { '': cuartos };
  const zona = filtros.zonas.length > 1 ? '*' : filtros.zonas[0] || '';

  return (
    <div className="explore">
      <div className="explore-banner">
        <span>{t('cabecera.cuartos')}</span>
        <h1>{t('explore.title')}</h1>
        <form role="search" onSubmit={e => {
          e.preventDefault();
          resultados.current.focus({ preventScroll: true });
          resultados.current.scrollIntoView({ block: 'start' });
        }}>
          <label>{t('cuartos.cuarto')}
            <input type="search" value={texto} placeholder={t('explore.query')}
              onChange={e => setTexto(e.target.value)} />
          </label>
          <ChoiceField label={t('cuartos.zona')} value={zona}
            summary={zona === '*' ? filtros.zonas.join(', ') : undefined}
            options={[
              { value: '', label: t('explore.areas') },
              ...[...new Set([...(opciones?.zonas || []), ...filtros.zonas])].map(z => ({ value: z, label: z })),
            ]}
            onChange={z => aplicarFiltros({ ...filtros, zonas: z ? [z] : [] })} />
          <ChoiceField label={t('cuartos.periodo')} value={filtros.periodo}
            options={[
              { value: '', label: t('explore.periods') },
              ...(opciones?.periodos || []).map(p => ({ value: p, label: traducirPeriodo(p) })),
            ]}
            onChange={periodo => aplicarFiltros({ ...filtros, periodo })} />
          <ChoiceField label={t('cuartos.ordenarPor').replace(/:$/, '')}
            value={ORDENES.find(o => o.orden === orden.orden && o.direccion === orden.direccion)?.clave || ''}
            options={[
              { value: '', label: t('explore.defaultOrder') },
              ...ORDENES.map(o => ({ value: o.clave, label: t('cuartos.' + o.clave) })),
            ]}
            onChange={clave => cambiarOrden(ORDENES.find(o => o.clave === clave) || orden)} />
          <button type="submit" aria-label={t('explore.search')}><FiSearch /></button>
        </form>
      </div>

      <div ref={resultados} tabIndex={-1} className="explore-tools">
        <div className="explore-types">
          {['', ...(opciones?.tipos || [])].map(tipo => {
            const Icon = iconos[tipo] || PiHouse;
            return <button key={tipo} aria-pressed={filtros.tipo === tipo}
              onClick={() => aplicarFiltros({ ...filtros, tipo: filtros.tipo === tipo ? '' : tipo })}>
              <Icon aria-hidden />{tipo ? traducirTipo(tipo) : t('explore.all')}
            </button>;
          })}
        </div>
        <div className="explore-actions">
          <button type="button" aria-pressed={vista==='mapa'} aria-label={t('geo.mapa')} onClick={()=>setVista('mapa')}><FiMapPin/></button>
          {VISTAS.map(({ clave, Icono }) => <button key={clave} onClick={() => setVista(clave)}
            aria-pressed={vista === clave} aria-label={t('cuartos.vista.' + clave)}><Icono /></button>)}
          <button onClick={comparar} disabled={modoComparar && seleccionados.length !== 2}>
            <MdCompare />{t('cuartos.comparar')} {modoComparar && seleccionados.length + '/2'}
          </button>
          {modoComparar && <button aria-label={t('comun.cancelar')} onClick={() => setModoComparar(false)}><FiX /></button>}
          <button className="explore-toggle" aria-expanded={filtrosAbiertos}
            aria-controls={filtrosAbiertos ? 'explore-filter-panel' : undefined} onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}>
            <MdTune />{t('cuartos.filtrar')}
          </button>
        </div>
      </div>
      <div className="explore-amenities" role="group" aria-labelledby="explore-amenities-title">
        <h2 id="explore-amenities-title">{t('explore.requiredServices')}</h2>
        <div className="explore-options">
          {SERVICIOS.map(({ id, Icono }) => {
            const activo = filtros.servicios.includes(id);
            return (
              <button type="button" key={id} aria-pressed={activo}
                onClick={() => aplicarFiltros(previos => ({
                  ...previos,
                  servicios: activo ? previos.servicios.filter(servicio => servicio !== id) : [...previos.servicios, id],
                }))}>
                {activo ? <FiCheck aria-hidden /> : <Icono aria-hidden />}
                {traducirServicio(id)}
              </button>
            );
          })}
        </div>
      </div>
      {filtrosAbiertos && (
        <div id="explore-filter-panel" className="explore-filter-panel">
          <RoomFilters filtros={filtros} onFilterChange={aplicarFiltros} opciones={opciones} />
          <div className="explore-filter-footer">
            <button type="button" className="explore-clear" onClick={limpiar} disabled={!filtrado}>
              <FiX aria-hidden />{t('explore.clear')}
            </button>
          </div>
        </div>
      )}

      <div aria-busy={cargando}>
        {error ? <p role="alert">{t('cuartos.error')} <button onClick={recargar}>{t('explore.retry')}</button></p>
          : cargando ? <div className="explore-grid" aria-label={t('comun.cargando')}>
            {[1,2,3,4].map(n => <div key={n} className="aspect-square rounded-xl bg-stone-100 motion-safe:animate-pulse" />)}
          </div> : !cuartos.length ? <p role="status">{t('cuartos.vacio')}</p> :
          vista==='mapa' ? <Suspense fallback={<p>{t('geo.cargando')}</p>}><MapaCatalogo cuartos={cuartos}/></Suspense> : Object.entries(grupos).map(([tipo, items]) => (
            <Collection key={tipo} rail={agrupar} lista={vista === 'fila'}
              title={tipo ? t('explore.' + tipo, { defaultValue: traducirTipo(tipo) }) : t('explore.results')}>
              {items.map((cuarto, i) => (
                <div key={cuarto.cuarto_id} className="relative">
                  {modoComparar && <input type="checkbox" checked={seleccionados.includes(cuarto.cuarto_id)}
                    onChange={() => alternarSeleccion(cuarto.cuarto_id)}
                    aria-label={t('cuartos.comparar') + ' ' + cuarto.nombre}
                    className={`absolute top-3 right-3 ${CAPAS.tarjeta} h-6 w-6 accent-primary`}
                    disabled={!seleccionados.includes(cuarto.cuarto_id) && seleccionados.length === 2} />}
                  <RoomCard cuarto={cuarto} variante={vista === 'fila' ? 'fila' : 'explorar'}
                    muestra={muestraDe(cuarto.cuarto_id || i)} />
                </div>
              ))}
            </Collection>
          ))}
      </div>
      {!error && !cargando && <Paginator paginacion={paginacion} onPageChange={irAPagina} />}
    </div>
  );
};

const iconos = { '': PiSquaresFour, Simple: PiBed, Compartido: PiUsers, Suite: PiArmchair, Minidepartamento: PiBuildings };

function Collection({ rail, lista, title, children }) {
  const { t } = useTranslation();
  const track = useRef(null);
  const [limits, setLimits] = useState({ start: true, end: true });
  useEffect(() => {
    if (!rail) return;
    const el = track.current;
    const update = () => setLimits({ start: el.scrollLeft < 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
    update();
    const observer = window.ResizeObserver && new ResizeObserver(update);
    observer?.observe(el);
    el.addEventListener('scroll', update);
    return () => { observer?.disconnect(); el.removeEventListener('scroll', update); };
  }, [rail, children.length]);
  const move = dir => track.current.scrollBy({ left: dir * track.current.clientWidth });
  return <section className="explore-collection" aria-label={title}>
    <div className="explore-heading">
      <h2>{title}</h2>
      {rail && !(limits.start && limits.end) && <>
        <button aria-label={t('comun.paginaAnterior')} disabled={limits.start} onClick={() => move(-1)}><FiChevronLeft /></button>
        <button aria-label={t('comun.paginaSiguiente')} disabled={limits.end} onClick={() => move(1)}><FiChevronRight /></button>
      </>}
    </div>
    <div ref={track} className={lista ? 'explore-list' : rail ? 'explore-grid rail' : 'explore-grid'}>{children}</div>
  </section>;
}

export default RoomList;
