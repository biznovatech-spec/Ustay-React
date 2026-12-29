import { useState } from 'react';
import { Range, getTrackBackground } from 'react-range';
import { useTranslation } from 'react-i18next';
import { FiCheck, FiStar } from 'react-icons/fi';
import SelectorUniversidad from '@/presentation/components/geo/SelectorUniversidad';

const Grupo = ({ titulo, children }) => (
  <div className="min-w-0">
    <h3 className="explore-filter-title">{titulo}</h3>
    <div className="explore-options">{children}</div>
  </div>
);

const Opcion = ({ activa, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={activa}
  >
    {children}
    {activa && <FiCheck aria-hidden />}
  </button>
);

// los valores salen de la base: no hay listas escritas a mano
export const RoomFilters = ({ filtros, onFilterChange, opciones }) => {
  const { t } = useTranslation();
  const limites = opciones?.precios;
  const [rango, setRango] = useState(null);

  const cambiar = (campo, valor) => {
    const nuevos = { ...filtros, [campo]: valor };
    onFilterChange(nuevos);
  };

  const alternar = (campo, valor) => {
    const actuales = filtros[campo];
    cambiar(
      campo,
      actuales.includes(valor) ? actuales.filter((v) => v !== valor) : [...actuales, valor]
    );
  };

  if (!opciones) return null;

  const valores = rango ?? filtros.precio ?? [limites.minimo, limites.maximo];

  return (
    <div className="explore-filters">
      <Grupo titulo={t('geo.cercanas')}>
        <SelectorUniversidad soloConCuartos universidadId={filtros.universidadId} sedeId={filtros.sedeId} onChange={(universidadId,sedeId)=>onFilterChange({...filtros,universidadId,sedeId})}/>
        <label className="grid gap-1 w-full">{t('geo.radio')}<select className="border rounded-lg p-2" value={filtros.distanciaMax||''} onChange={e=>cambiar('distanciaMax',e.target.value)}>
          <option value="">{t('geo.todas')}</option><option value="500">500 m</option><option value="1000">1 km</option><option value="3000">3 km</option>
        </select></label>
        <label className="grid gap-1 w-full">{t('geo.modo')}<select className="border rounded-lg p-2" value={filtros.modoRuta||'peatonal'} onChange={e=>cambiar('modoRuta',e.target.value)}><option value="peatonal">{t('geo.pie')}</option><option value="vehicular">{t('geo.auto')}</option></select></label>
        <label className="grid gap-1 w-full">{t('geo.tiempo')}<select className="border rounded-lg p-2" value={filtros.minutosMax||''} onChange={e=>cambiar('minutosMax',e.target.value)}><option value="">{t('geo.todas')}</option>{[5,10,15,20,30,60].map(n=><option key={n} value={n}>{n} min</option>)}</select></label>
        {!!filtros.minutosMax&&<p className="text-sm">{t('geo.tiempoCache')}</p>}
      </Grupo>

      <div className="min-w-0">
        <h3 className="explore-filter-title">{t('cuartos.precios')}</h3>
        <div className="explore-price-values">
          <span>S/ {valores[0]}</span><span>S/ {valores[1]}</span>
        </div>
        {limites.maximo > limites.minimo && <Range
          step={1}
          min={limites.minimo}
          max={limites.maximo}
          values={valores}
          onChange={setRango}
          onFinalChange={elegidos => {
            setRango(null);
            cambiar('precio', elegidos[0] === limites.minimo && elegidos[1] === limites.maximo ? null : elegidos);
          }}
          renderTrack={({ props, children }) => (
            <div {...props} className="explore-price-track">
              <div className="explore-price-fill" style={{
                background: getTrackBackground({
                  min: limites.minimo, max: limites.maximo, values: valores,
                  colors: ['var(--linea)', 'var(--naranja)', 'var(--linea)'],
                }),
              }} />
              {children}
            </div>
          )}
          renderThumb={({ props, index }) => {
            const { key, ...resto } = props;
            return (
              <div key={key} {...resto} className="explore-price-thumb"
                aria-label={t(index === 0 ? 'explore.minPrice' : 'explore.maxPrice')} />
            );
          }}
        />}
      </div>


      <Grupo titulo={t('cuartos.zona')}>
        {opciones.zonas.length > 0 ? (
          opciones.zonas.map((zona) => (
            <Opcion
              key={zona}
              activa={filtros.zonas.includes(zona)}
              onClick={() => alternar('zonas', zona)}
            >
              {zona}
            </Opcion>
          ))
        ) : (
          <p className="text-sm text-gray-500">{t('cuartos.sinZonas')}</p>
        )}
      </Grupo>

      <Grupo titulo={t('cuartos.valoracion')}>
        {[1, 2, 3, 4, 5].map((valor) => (
          <Opcion
            key={valor}
            activa={filtros.valoraciones.includes(valor)}
            onClick={() => alternar('valoraciones', valor)}
          >
            <FiStar aria-hidden /> ({valor})
          </Opcion>
        ))}
      </Grupo>
    </div>
  );
};

export default RoomFilters;
