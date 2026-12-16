import { simbolo } from '@/shared/moneda';
import { useTranslation } from 'react-i18next';
import { MdDeleteOutline } from 'react-icons/md';
import { BiLinkAlt } from 'react-icons/bi';
import { FiArrowRight } from 'react-icons/fi';
import { FaSortDown, FaSortUp } from 'react-icons/fa';
import { Paginator } from '@/presentation/components/common/Paginator';
import { traducirPeriodo, traducirTipo } from '@/shared/catalogo';

const COLUMNAS = ['miniatura', 'direccion', 'partner', 'tipo'];

const BotonAccion = ({ etiqueta, onClick, desactivado, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={desactivado}
    aria-label={etiqueta}
    title={etiqueta}
    className="rounded border-2 border-primary p-2 text-primary transition hover:bg-primary hover:text-white disabled:border-gray-200 disabled:text-gray-300 disabled:hover:bg-transparent disabled:hover:text-gray-300"
  >
    {children}
  </button>
);

// la pagina y el orden los decide el servidor: aqui solo se dibuja lo que llego
const FavoriteTable = ({
  favoritos,
  orden,
  onOrden,
  onQuitar,
  onCopiar,
  onAbrir,
  paginacion,
  onPageChange,
}) => {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-3xl">
        <thead>
          <tr className="border-b border-gray-200 text-sm text-gray-500">
            {COLUMNAS.map((columna) => (
              <th key={columna} className="px-4 py-3 text-left font-medium">
                {t(`favoritos.${columna}`)}
              </th>
            ))}
            <th className="px-4 py-3 text-left font-medium">
              <span className="flex items-center gap-2">
                {t('favoritos.precio')}
                <span className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => onOrden('asc')}
                    aria-label={t('favoritos.ordenarPrecio')}
                    aria-pressed={orden === 'asc'}
                    className={orden === 'asc' ? 'text-primary' : 'text-gray-400'}
                  >
                    <FaSortUp className="translate-y-1" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOrden('desc')}
                    aria-label={t('favoritos.ordenarPrecio')}
                    aria-pressed={orden === 'desc'}
                    className={orden === 'desc' ? 'text-primary' : 'text-gray-400'}
                  >
                    <FaSortDown className="-translate-y-1" />
                  </button>
                </span>
              </span>
            </th>
            <th className="px-4 py-3 text-left font-medium">{t('favoritos.opciones')}</th>
          </tr>
        </thead>
        <tbody>
          {favoritos.map((favorito) => {
            // la propiedad volvio a revision: el cuarto sigue guardado pero ya no abre
            const cerrado = favorito.publico === false;

            return (
            <tr key={favorito.favorito_id} className="border-b border-gray-100 last:border-0">
              <td className="px-4 py-3">
                <img
                  src={favorito.imagen}
                  alt={favorito.nombre_cuarto}
                  className="h-16 w-20 rounded object-cover"
                />
              </td>
              <td className="px-4 py-3">
                {cerrado ? (
                  <p className="text-left font-medium text-gray-400">{favorito.nombre_cuarto}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAbrir(favorito)}
                    className="text-left font-medium text-primary hover:underline"
                  >
                    {favorito.nombre_cuarto}
                  </button>
                )}
                <p className="text-sm text-gray-500">{favorito.direccion_propiedad}</p>
                {cerrado && (
                  <span className="mt-1 inline-block rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                    {t('favoritos.noDisponible')}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-secondary">{favorito.partner}</td>
              <td className="px-4 py-3 text-gray-400">{traducirTipo(favorito.tipo_cuarto)}</td>
              <td className="px-4 py-3 whitespace-nowrap text-secondary">
                {simbolo(favorito.moneda)} {favorito.precio}/{traducirPeriodo(favorito.periodo)}
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <BotonAccion
                    etiqueta={t('favoritos.quitar')}
                    onClick={() => onQuitar(favorito.favorito_id)}
                  >
                    <MdDeleteOutline size={14} />
                  </BotonAccion>
                  <BotonAccion
                    etiqueta={t('favoritos.copiar')}
                    onClick={() => onCopiar(favorito)}
                    desactivado={cerrado}
                  >
                    <BiLinkAlt size={14} />
                  </BotonAccion>
                  <BotonAccion
                    etiqueta={t('favoritos.abrir')}
                    onClick={() => onAbrir(favorito)}
                    desactivado={cerrado}
                  >
                    <FiArrowRight size={14} />
                  </BotonAccion>
                </div>
              </td>
            </tr>
            );
          })}
        </tbody>
      </table>

      <Paginator paginacion={paginacion} onPageChange={onPageChange} />
    </div>
  );
};

export default FavoriteTable;
