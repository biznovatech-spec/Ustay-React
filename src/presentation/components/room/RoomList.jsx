import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CiSearch } from 'react-icons/ci';
import { MdCompare, MdOutlineGridView, MdOutlineMenu, MdTune } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { RoomCard } from './RoomCard';
import { RoomFilters } from './RoomFilters/RoomFilters';
import { ORDENES, useListadoCuartos } from './room-list/useListadoCuartos';
import { RoomListSkeleton } from '@/presentation/components/common/skeleton';
import { Paginator } from '@/presentation/components/common/Paginator';
import { CAPAS } from '@/shared/capas';

const POR_PAGINA = 9;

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
    error,
    irAPagina,
    aplicarFiltros,
    orden,
    cambiarOrden,
    texto,
    setTexto,
    opciones,
  } = useListadoCuartos(POR_PAGINA);

  const [vista, setVista] = useState('reja');
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const [mostrarBusqueda, setMostrarBusqueda] = useState(false);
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

  if (error) {
    return <div className="p-10 text-center text-red-500">{t('cuartos.error')}</div>;
  }

  return (
    <div className="flex flex-col gap-8 px-4 md:px-8 lg:flex-row lg:px-32">
      <aside className="w-full lg:w-64 lg:flex-shrink-0">
        <h2 className="mb-4 text-2xl font-bold leading-tight text-secondary">
          {t('cuartos.titulo')}
        </h2>

        {/* en el movil los filtros ocupaban toda la pantalla antes de ver un solo cuarto */}
        <button
          type="button"
          onClick={() => setFiltrosAbiertos((abiertos) => !abiertos)}
          aria-expanded={filtrosAbiertos}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded border border-gray-300 py-2 text-sm text-secondary lg:hidden"
        >
          <MdTune size={16} />
          {t('cuartos.filtrar')}
        </button>

        <div className={filtrosAbiertos ? 'block' : 'hidden lg:block'}>
          <RoomFilters onFilterChange={aplicarFiltros} opciones={opciones} />
        </div>
      </aside>

      <div className="flex-1">
        <div className="mb-6 flex flex-wrap justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="text-lg font-semibold text-secondary lg:text-xl">
              {t('cuartos.ordenarPor')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {ORDENES.map((opcion) => (
                <button
                  key={`${opcion.orden}-${opcion.direccion}`}
                  onClick={() => cambiarOrden(opcion)}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs lg:px-4 lg:text-sm ${
                    orden.orden === opcion.orden && orden.direccion === opcion.direccion
                      ? 'border-secondary bg-secondary text-white'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                  }`}
                >
                  {t(`cuartos.${opcion.clave}`)}
                  <opcion.Icono className="text-xs" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                {VISTAS.map(({ clave, Icono }) => (
                  <button
                    key={clave}
                    type="button"
                    onClick={() => setVista(clave)}
                    aria-pressed={vista === clave}
                    aria-label={t(`cuartos.vista.${clave}`)}
                    className={`rounded border-2 p-1 transition ${
                      vista === clave
                        ? 'border-primary text-primary'
                        : 'border-gray-300 text-gray-500 hover:border-gray-400'
                    }`}
                  >
                    <Icono size={16} />
                  </button>
                ))}
              </div>

              <button
                className={`flex items-center gap-2 rounded border px-3 py-1 ${
                  modoComparar && seleccionados.length === 2
                    ? 'border-primary bg-primary text-white'
                    : 'border-gray-300 text-gray-500'
                }`}
                onClick={comparar}
                disabled={modoComparar && seleccionados.length !== 2}
              >
                <span>{t('cuartos.comparar')}</span>
                <MdCompare size={16} />
              </button>
            </div>

            {mostrarBusqueda || texto ? (
              <input
                type="text"
                className="w-52 border-b border-gray-300 bg-white px-2 py-1 text-gray-700 placeholder-gray-400 focus:border-primary focus:outline-none"
                placeholder={t('cuartos.buscar')}
                value={texto}
                onChange={(evento) => setTexto(evento.target.value)}
                onBlur={() => setMostrarBusqueda(false)}
                autoFocus
              />
            ) : (
              <button
                type="button"
                aria-label={t('cuartos.buscar')}
                onClick={() => setMostrarBusqueda(true)}
              >
                <CiSearch className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {cargando ? (
          <RoomListSkeleton cards={POR_PAGINA} soloTarjetas />
        ) : cuartos.length === 0 ? (
          <p className="py-16 text-center text-gray-500">{t('cuartos.vacio')}</p>
        ) : (
          <div
            className={
              vista === 'reja'
                ? 'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6'
                : 'flex flex-col gap-4'
            }
          >
            {cuartos.map((cuarto) => (
              <div key={cuarto.cuarto_id} className="relative">
                {modoComparar && (
                  <input
                    type="checkbox"
                    checked={seleccionados.includes(cuarto.cuarto_id)}
                    onChange={() => alternarSeleccion(cuarto.cuarto_id)}
                    aria-label={t('cuartos.comparar')}
                    className={`absolute top-3 right-3 ${CAPAS.tarjeta} h-5 w-5 accent-primary`}
                    disabled={
                      !seleccionados.includes(cuarto.cuarto_id) && seleccionados.length === 2
                    }
                  />
                )}
                <RoomCard cuarto={cuarto} variante={vista} />
              </div>
            ))}
          </div>
        )}

        <Paginator paginacion={paginacion} onPageChange={irAPagina} />
      </div>
    </div>
  );
};

export default RoomList;
