import { useCallback, useState } from 'react';
import PropertyHeader from '../components/PropertyHeader';
import RegisterProperty from '../components/property/RegisterProperty';
import PropertyRoomCard from '../components/property/PropertyRoomCard';
import { getPropertiesByPartner } from '@/infrastructure/services/property.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import { PropertyGridSkeleton } from '@/presentation/components/common/skeleton';
import { usePaginado } from '@/presentation/hooks/usePaginado';

const POR_PAGINA = 6;

export default function PropertyContent() {
  const partnerId = localStorage.getItem('userId');
  const [mostrarRegistro, setMostrarRegistro] = useState(false);

  const consultar = useCallback(
    (parametros) => getPropertiesByPartner(partnerId, parametros),
    [partnerId]
  );

  const { datos, paginacion, cargando, irAPagina } = usePaginado(consultar, {
    porPagina: POR_PAGINA,
    activo: Boolean(partnerId),
  });

  const propiedades = datos?.propiedades || [];

  return (
    <div>
      <PropertyHeader
        title="Propiedades"
        descripcion="Registra tu propiedad, verifícalo y empieza a publicar los inmuebles que hay dentro de este."
      />

      {!mostrarRegistro && (
        <div className="flex justify-end mt-2 mr-6">
          <button
            className="border px-4 py-2 rounded bg-white hover:bg-gray-100 shadow text-black font-semibold"
            onClick={() => setMostrarRegistro(true)}
          >
            Registrar Propiedad +
          </button>
        </div>
      )}

      {mostrarRegistro ? (
        <RegisterProperty onClose={() => setMostrarRegistro(false)} hasProperties={propiedades.length > 0} />
      ) : cargando ? (
        <PropertyGridSkeleton cards={POR_PAGINA} />
      ) : propiedades.length === 0 ? (
        <RegisterProperty onClose={() => setMostrarRegistro(false)} hasProperties={false} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 justify-items-center mt-8">
            {propiedades.map((propiedad) => (
              <PropertyRoomCard
                key={propiedad.propiedad_id}
                id={propiedad.propiedad_id}
                foto={propiedad.foto}
                name={propiedad.nombre || propiedad.direccion || 'Propiedad'}
                direccion_completa={propiedad.direccion_completa}
                n_pisos={propiedad.n_pisos}
                descripcion={propiedad.descripcion}
                floors={propiedad.n_pisos}
                estado_verificacion={propiedad.estado_verificacion || 'No verificado'}
              />
            ))}
          </div>

          <Paginator paginacion={paginacion} onPageChange={irAPagina} />
        </>
      )}
    </div>
  );
}
