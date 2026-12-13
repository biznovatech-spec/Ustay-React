import { useEffect, useState } from 'react';
import { Range } from 'react-range';
import { useTranslation } from 'react-i18next';
import { traducirPeriodo, traducirTipo } from '@/shared/catalogo';
import { Rating } from '@/presentation/components/common/Rating';

const Grupo = ({ titulo, children }) => (
  <div className="border-t border-gray-200 pt-4">
    <h3 className="mb-2 font-bold text-secondary">{titulo}</h3>
    <div className="space-y-1.5">{children}</div>
  </div>
);

const Opcion = ({ activa, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={activa}
    className={`block w-full text-left text-sm transition-colors ${
      activa ? 'font-semibold text-primary' : 'text-gray-600 hover:text-secondary'
    }`}
  >
    {children}
  </button>
);

// los valores salen de la base: no hay listas escritas a mano
export const RoomFilters = ({ onFilterChange = () => {}, opciones }) => {
  const { t } = useTranslation();
  const limites = opciones?.precios;
  const [filtros, setFiltros] = useState({
    tipo: '',
    periodo: '',
    precio: null,
    zonas: [],
    valoraciones: [],
  });
  const [rango, setRango] = useState([0, 1000]);

  // el deslizador arranca en el precio real mas bajo y mas alto que hay
  useEffect(() => {
    if (limites) setRango([limites.minimo, limites.maximo]);
  }, [limites]);

  const cambiar = (campo, valor) => {
    const nuevos = { ...filtros, [campo]: valor };
    setFiltros(nuevos);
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

  // en el primer dibujo los limites aun no se han aplicado al deslizador
  const valores = [
    Math.max(rango[0], limites.minimo),
    Math.min(rango[1], limites.maximo),
  ];

  return (
    <div className="space-y-5">
      <Grupo titulo={t('cuartos.tipos')}>
        {opciones.tipos.map((tipo) => (
          <Opcion
            key={tipo}
            activa={filtros.tipo === tipo}
            onClick={() => cambiar('tipo', filtros.tipo === tipo ? '' : tipo)}
          >
            {traducirTipo(tipo)}
          </Opcion>
        ))}
      </Grupo>

      <div className="border-t border-gray-200 pt-4">
        <h3 className="mb-2 font-bold text-secondary">{t('cuartos.precios')}</h3>
        <Range
          step={10}
          min={limites.minimo}
          max={limites.maximo}
          values={valores}
          onChange={setRango}
          onFinalChange={(elegidos) => cambiar('precio', elegidos)}
          renderTrack={({ props, children }) => (
            <div {...props} className="relative mt-5 mb-4 h-px bg-secondary">
              {children}
            </div>
          )}
          renderThumb={({ props, index, isDragged }) => {
            const { key, ...resto } = props;
            return (
              <div key={key} {...resto} className="flex flex-col items-center">
                <span className="mb-1 text-xs text-gray-500">{valores[index]}</span>
                <div className={`h-5 w-0.5 ${isDragged ? 'bg-primary' : 'bg-primary/80'}`} />
              </div>
            );
          }}
        />
      </div>

      <Grupo titulo={t('cuartos.periodo')}>
        {opciones.periodos.map((periodo) => (
          <Opcion
            key={periodo}
            activa={filtros.periodo === periodo}
            onClick={() => cambiar('periodo', filtros.periodo === periodo ? '' : periodo)}
          >
            {traducirPeriodo(periodo)}
          </Opcion>
        ))}
      </Grupo>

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
            <span className="flex items-center gap-2">
              <span className="text-gray-500">({valor})</span>
              <Rating valor={valor} estrellas className="text-secondary" />
            </span>
          </Opcion>
        ))}
      </Grupo>
    </div>
  );
};

export default RoomFilters;
