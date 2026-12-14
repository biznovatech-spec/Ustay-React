import { rutaCuarto } from '@/shared/rutasCuarto';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { estadoPropiedad } from './estado';
import { getPropertyByUuid, getPropertyById } from '@/infrastructure/services/property.service';
import ROOM from '@/presentation/assets/img/room.png';
import MapSelector from '@/presentation/partner/components/MapSelector';
import { PropertyDetailSkeleton } from '@/presentation/components/common/skeleton';
import { Rating } from '@/presentation/components/common/Rating';

const PropertyRoomDetail = () => {
  const { id, uuid } = useParams();
  const [property, setProperty] = useState(null);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await (uuid ? getPropertyByUuid(uuid) : getPropertyById(id));
        setProperty(data.propiedad);
      } catch (err) {
        setError(err.message || 'No se pudo cargar la propiedad');
      }
    };
    load();
  }, [id, uuid]);

  if (error) return <p role="alert" className="p-6">{error}</p>;
  if (!property) return <PropertyDetailSkeleton />;

  const estado = estadoPropiedad(property.estado_verificacion);
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <div className="grid grid-cols-3 gap-2 mb-6">
          {[property.foto, property.foto_2, property.foto_3].map((url, i) => (
            <img key={i} src={url || ROOM} className="w-full h-40 object-cover rounded" alt="" />
          ))}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">
            {property.nombre || 'Propiedad de ' + [property.nombre_partner, property.apellido_partner].filter(Boolean).join(' ')}
          </h2>
          <p className="text-gray-600 mb-2">{property.direccion || property.direccion_completa}</p>
          {property.referencia && <p className="mb-2 text-sm text-gray-600"><strong>Referencia</strong> · {property.referencia}</p>}
          {property.reglas && <p className="mb-2 whitespace-pre-wrap text-sm text-gray-600"><strong>Reglas</strong> · {property.reglas}</p>}
          <p className="text-sm text-gray-500 mb-4">
            A verificar los datos del propietario y su condición de titular del predio.
          </p>

          <div className="flex flex-col gap-2 text-sm text-gray-700">
            <div><strong>Teléfono:</strong> {property.telefono_partner}</div>
            <div><strong>Correo:</strong> {property.correo_partner}</div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 mt-6 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-500">Cant. Pisos</p>
              <p className="font-semibold text-lg">{property.n_pisos}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Cant. Cuartos</p>
              <p className="font-semibold text-lg">{property.cuartos?.length ?? 0}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Zona</p>
              <p className="font-semibold text-lg">{property.zona}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Verificación</p>
              <p className="font-semibold text-lg">{estado}</p>
            </div>
          </div>

          <div className="mt-6">
            {property.latitud != null && property.longitud != null && <MapSelector
              selectedCoords={{
                lat: parseFloat(property.latitud),
                lng: parseFloat(property.longitud),
              }}
              readOnly={true}
            />}
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Reglas de la casa</h3>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {property.reglas}
            </p>
          </div>

          {property.descripcion && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-2">Descripción</h3>
              <p className="text-sm text-gray-700">{property.descripcion}</p>
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="bg-secondary text-white p-4 rounded-lg">
          {['Verificado', 'No verificado', 'Rechazado'].includes(estado) && <button
            onClick={() => navigate(`/IMS/property/editar-propiedad/${property.propiedad_id}`)}
            className="w-full mb-2 bg-white text-secondary py-2 rounded font-semibold"
          >
            Editar
          </button>}
          <button className="w-full border border-white py-2 rounded" onClick={() => navigate('/IMS/property')}>
            Volver a propiedades
          </button>
        </div>

        <div className="mt-6 bg-white rounded shadow p-4">
          <h3 className="font-semibold text-gray-700 mb-2">
            Lista de cuartos ({property.cuartos.length})
          </h3>
          <ul className="space-y-4">
            {property.cuartos.map((cuarto) => (
              <li
                key={cuarto.cuarto_id}
                className="flex items-start gap-2 cursor-pointer"
                onClick={() => navigate(rutaCuarto(cuarto))}
              >
                <img src={ROOM} className="w-20 h-20 object-cover rounded" alt="cuarto" />
                <div>
                  <p className="font-semibold text-sm">{cuarto.nombre}</p>
                  <p className="text-xs text-gray-500">
                    S/.{cuarto.precio} / {cuarto.periodo}
                  </p>
                  <Rating valor={cuarto.valoracion} estrellas className="text-xs" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PropertyRoomDetail;
