import { useState } from 'react';
import { Range, getTrackBackground } from 'react-range';
import { useTranslation } from 'react-i18next';
import { FiCheck, FiStar } from 'react-icons/fi';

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
                  colors: ['#e6e1db', '#f77921', '#e6e1db'],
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
