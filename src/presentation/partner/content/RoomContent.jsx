import { useCallback, useEffect, useMemo, useState } from 'react';
import PropertyHeader from '../components/PropertyHeader';
import RoomCard from '../components/room/RoomCard';
import {
  getRoomsByPartner,
  getPropertiesByPartner,
} from '@/infrastructure/services/property.service';
import RegisterRoom from '../components/room/RegisterRoom';
import { Paginator } from '@/presentation/components/common/Paginator';
import { PartnerRoomGridSkeleton } from '@/presentation/components/common/skeleton';
import { usePaginado } from '@/presentation/hooks/usePaginado';

const POR_PAGINA = 6;

export default function RoomContent() {
  const partnerId = localStorage.getItem('userId');
  const [mostrarRegistro, setMostrarRegistro] = useState(false);
  const [propiedades, setPropiedades] = useState([]);
  const [propiedadId, setPropiedadId] = useState(null);

  // el selector necesita todas las propiedades del partner, que son pocas
  useEffect(() => {
    if (!partnerId) return;
    getPropertiesByPartner(partnerId, { porPagina: 100 })
      .then((datos) =>
        setPropiedades(
          (datos.propiedades || []).map((p) => ({
            id: p.propiedad_id,
            direccion: p.direccion || p.direccion_completa || `Propiedad ${p.propiedad_id}`,
          }))
        )
      )
      .catch((error) => console.error('Error al cargar propiedades:', error));
  }, [partnerId]);

  const consultar = useCallback(
    (parametros) => getRoomsByPartner(partnerId, parametros),
    [partnerId]
  );

  const parametros = useMemo(() => ({ propiedadId: propiedadId || undefined }), [propiedadId]);

  const { datos, paginacion, cargando, irAPagina, recargar } = usePaginado(consultar, {
    porPagina: POR_PAGINA,
    parametros,
    activo: Boolean(partnerId),
  });

  const cuartos = datos?.cuartos || [];

  return (
    <div className='mb-4'>
      <PropertyHeader
        title='Cuartos'
        descripcion='Registra tu propiedad, verifícalo y empieza a publicar los inmuebles que hay dentro de este.'
      />

      {!mostrarRegistro && (
        <div className='flex justify-between mt-2 mx-22'>
          <div>
            <select
              name='property'
              id='property'
              className='border p-2 rounded-md'
              value={propiedadId || ''}
              onChange={(evento) => {
                const valor = evento.target.value;
                setPropiedadId(valor === '' ? null : Number(valor));
              }}
            >
              <option value=''>Todas las propiedades</option>
              {propiedades.map((propiedad) => (
                <option key={propiedad.id} value={propiedad.id}>
                  {propiedad.direccion}
                </option>
              ))}
            </select>
          </div>
          <div>
            <button
              className='border px-4 py-2 rounded bg-white hover:bg-gray-100 shadow text-black font-semibold'
              onClick={() => {
                if (!propiedadId) {
                  alert('Selecciona una propiedad antes de registrar un cuarto');
                  return;
                }
                setMostrarRegistro(true);
              }}
            >
              Registrar Cuarto +
            </button>
          </div>
        </div>
      )}

      {mostrarRegistro ? (
        <RegisterRoom
          onClose={() => setMostrarRegistro(false)}
          hasRooms={cuartos.length > 0}
          propiedadId={propiedadId}
        />
      ) : cargando ? (
        <PartnerRoomGridSkeleton cards={POR_PAGINA} />
      ) : cuartos.length === 0 ? (
        <div className='text-center my-8'>No hay cuartos registrados para esta propiedad.</div>
      ) : (
        <>
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-8'>
            {cuartos.map((cuarto) => (
              <RoomCard
                key={cuarto.cuarto_id}
                id={cuarto.cuarto_id}
                foto={cuarto.foto || cuarto.foto_propiedad}
                nombre={cuarto.nombre}
                descripcion={cuarto.descripcion}
                tipo_cuarto={cuarto.tipo_cuarto}
                periodo={cuarto.periodo || cuarto.propiedad?.periodo || 'No especificado'}
                estado={cuarto.disponibilidad === 1 ? 'Disponible' : 'No disponible'}
                precio={cuarto.precio}
                estado_verificacion={cuarto.propiedad?.estado_verificacion || 'No disponible'}
                onDeleted={recargar}
              />
            ))}
          </div>

          <Paginator paginacion={paginacion} onPageChange={irAPagina} />
        </>
      )}
    </div>
  );
}
