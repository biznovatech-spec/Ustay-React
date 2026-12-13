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

  const { datos, paginacion, cargando, irAPagina, pagina, recargar, error } = usePaginado(consultar, {
    porPagina: POR_PAGINA,
    activo: Boolean(partnerId),
  });

  const propiedades = datos?.propiedades || [];

  return (
    <div>
      <PropertyHeader
        title="Propiedades"
        descripcion="Registra tus propiedades, solicita su verificación y consulta el estado de cada una."
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
      {!mostrarRegistro && propiedades.length > 0 && (
        <div className="flex justify-end mb-5">
          <button
            className="border px-4 py-2 rounded bg-white hover:bg-gray-100 shadow text-black font-semibold"
            onClick={() => setMostrarRegistro(true)}
          >
            Registrar ＋
          </button>
        </div>
      )}

      {error ? <button onClick={recargar}>No se pudieron cargar las propiedades. Reintentar</button> : mostrarRegistro ? (
        <RegisterProperty onClose={() => { setMostrarRegistro(false); recargar(); }} hasProperties={propiedades.length > 0} />
      ) : cargando ? (
        <PropertyGridSkeleton cards={POR_PAGINA} />
      ) : propiedades.length === 0 ? (
        <RegisterProperty onClose={recargar} hasProperties={false} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {propiedades.map((propiedad, indice) => (
              <PropertyRoomCard
                key={propiedad.propiedad_id}
                propiedad={propiedad}
                numero={(pagina - 1) * POR_PAGINA + indice + 1}
                onCambio={(borrar) => borrar && propiedades.length === 1 && pagina > 1
                  ? irAPagina(pagina - 1) : recargar()}
              />
            ))}
          </div>

          <Paginator paginacion={paginacion} onPageChange={irAPagina} />
        </>
      )}
      </div>
    </div>
  );
}
