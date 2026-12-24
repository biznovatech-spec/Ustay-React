import { simbolo } from '@/shared/moneda';
import { rutaCuarto } from '@/shared/rutasCuarto';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import MapSelector from '@/presentation/partner/components/MapSelector';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { primeraFoto } from '@/shared/fotos';
import { traducirPeriodo, traducirServicio, traducirTipo } from '@/shared/catalogo';

// cada fila dice que mirar del cuarto; el orden es el de la tabla
const FILAS = [
  { clave: 'nombre', valor: (c) => c.nombre },
  { clave: 'descripcion', valor: (c) => c.descripcion },
  { clave: 'ubicacion', valor: (c) => c.direccion_propiedad },
  { clave: 'tipo', valor: (c) => traducirTipo(c.tipo_cuarto) },
  { clave: 'dimensiones', valor: (c) => c.dimensiones },
  { clave: 'piso', valor: (c) => c.n_piso },
  { clave: 'numero', valor: (c) => c.n_cuarto },
];

const Fila = ({ titulo, impar, children }) => (
  <tr className={impar ? 'bg-gray-50' : 'bg-white'}>
    <th scope="row" className="w-44 px-4 py-3 text-right align-top font-medium text-secondary">
      {titulo}
    </th>
    {children}
  </tr>
);

const Celda = ({ children }) => (
  <td className="px-4 py-3 align-top text-sm text-gray-600">{children}</td>
);

// las lineas llegan separadas por comas o por saltos y se muestran una por una
const enLineas = (texto) =>
  (texto || '')
    .split(/[\n,]/)
    .map((linea) => linea.trim())
    .filter(Boolean);

const CompareRoom = ({ rooms = [] }) => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const navegar = useNavigate();

  if (!isAuthenticated) {
    return <p className="py-16 text-center text-gray-500">{t('comparar.iniciaSesion')}</p>;
  }

  if (rooms.length === 0) {
    return <p className="py-16 text-center text-gray-500">{t('comparar.vacio')}</p>;
  }

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-secondary">{t('comparar.titulo')}</h2>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-3xl border-collapse">
          <tbody>
            <Fila titulo={t('comparar.imagenes')}>
              {rooms.map((cuarto) => (
                <Celda key={cuarto.cuarto_id}>
                  <button
                    type="button"
                    onClick={() => navegar(rutaCuarto(cuarto))}
                    className="block w-full"
                  >
                    <img
                      src={primeraFoto(cuarto)}
                      alt={cuarto.nombre || traducirTipo(cuarto.tipo_cuarto)}
                      className="h-40 w-full rounded-lg object-cover transition hover:opacity-90"
                    />
                  </button>
                </Celda>
              ))}
            </Fila>

            {FILAS.map(({ clave, valor }, i) => (
              <Fila key={clave} titulo={t(`comparar.${clave}`)} impar={i % 2 === 0}>
                {rooms.map((cuarto) => (
                  <Celda key={cuarto.cuarto_id}>{valor(cuarto) || '—'}</Celda>
                ))}
              </Fila>
            ))}

            <Fila titulo={t('comparar.precio')} impar={FILAS.length % 2 === 0}>
              {rooms.map((cuarto) => (
                <Celda key={cuarto.cuarto_id}>
                  <span className="font-semibold text-secondary">{simbolo(cuarto.moneda)} {cuarto.precio}</span>
                  <span>/{traducirPeriodo(cuarto.periodo)}</span>
                </Celda>
              ))}
            </Fila>

            <Fila titulo={t('comparar.informacion')} impar={FILAS.length % 2 === 1}>
              {rooms.map((cuarto) => (
                <Celda key={cuarto.cuarto_id}>
                  {enLineas(cuarto.informacion_adicional).map((linea) => (
                    <p key={linea}>{linea}</p>
                  ))}
                </Celda>
              ))}
            </Fila>

            <Fila titulo={t('comparar.servicios')} impar={FILAS.length % 2 === 0}>
              {rooms.map((cuarto) => (
                <Celda key={cuarto.cuarto_id}>
                  {cuarto.servicios?.length ? (
                    cuarto.servicios.map((servicio) => (
                      <p key={servicio.servicio_id}>
                        <span className="font-semibold text-secondary">
                          {traducirServicio(servicio.servicio)}:
                        </span>{' '}
                        {servicio.descripcion}
                      </p>
                    ))
                  ) : (
                    <p>{t('comparar.sinServicios')}</p>
                  )}
                </Celda>
              ))}
            </Fila>

            <Fila titulo={t('comparar.mapa')} impar={FILAS.length % 2 === 1}>
              {rooms.map((cuarto) => (
                <Celda key={cuarto.cuarto_id}>
                  {cuarto.latitud && cuarto.longitud ? (
                    <MapSelector
                      selectedCoords={{
                        lat: parseFloat(cuarto.latitud),
                        lng: parseFloat(cuarto.longitud),
                      }}
                      readOnly
                    />
                  ) : (
                    <p>{t('cuartos.sinUbicacion')}</p>
                  )}
                </Celda>
              ))}
            </Fila>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompareRoom;
