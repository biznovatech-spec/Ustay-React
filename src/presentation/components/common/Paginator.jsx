import { useTranslation } from 'react-i18next';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { ventanaDePaginas, rangoVisible } from '@/shared/paginas';

const BOTON = 'min-w-9 h-9 px-2 rounded-lg text-sm transition-colors';

const Flecha = ({ hacia, onClick, deshabilitada, etiqueta }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={deshabilitada}
    aria-label={etiqueta}
    className={`${BOTON} flex items-center justify-center text-gray-500 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent`}
  >
    {hacia === 'atras' ? <FiChevronLeft size={12} /> : <FiChevronRight size={12} />}
  </button>
);

// paginador unico: se le pasa la paginacion que devolvio la API
export const Paginator = ({ paginacion, onPageChange, mostrarTotal = true }) => {
  const { t } = useTranslation();

  if (!paginacion) return null;

  const { pagina, totalPaginas, total } = paginacion;
  if (totalPaginas <= 1) return null;

  const ir = (destino) => {
    if (destino < 1 || destino > totalPaginas || destino === pagina) return;
    onPageChange(destino);
  };

  const { desde, hasta } = rangoVisible(paginacion);

  return (
    <nav className="flex flex-wrap items-center justify-center gap-3 mt-8" aria-label={t('comun.paginacion')}>
      {mostrarTotal && (
        <span className="text-sm text-gray-500">
          {t('comun.rango', { desde, hasta, total })}
        </span>
      )}

      <div className="flex items-center gap-1">
        <Flecha hacia="atras" etiqueta={t('comun.paginaAnterior')} onClick={() => ir(pagina - 1)} deshabilitada={pagina === 1} />

        {ventanaDePaginas(pagina, totalPaginas).map((item, i) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              onClick={() => ir(item)}
              aria-current={item === pagina ? 'page' : undefined}
              className={`${BOTON} ${
                item === pagina
                  ? 'bg-primary text-white font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {item}
            </button>
          ) : (
            <span key={`${item}-${i}`} className="px-1 text-gray-400 select-none">
              ...
            </span>
          )
        )}

        <Flecha
          hacia="adelante"
          etiqueta={t('comun.paginaSiguiente')}
          onClick={() => ir(pagina + 1)}
          deshabilitada={pagina === totalPaginas}
        />
      </div>
    </nav>
  );
};

export default Paginator;
