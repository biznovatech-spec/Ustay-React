import { Button } from '@/presentation/components/common/Button';
import { FiPlus } from 'react-icons/fi';
import { useCallback, useState } from 'react';
import PropertyHeader from '../components/PropertyHeader';
import RegisterProperty from '../components/property/RegisterProperty';
import PropertyRoomCard from '../components/property/PropertyRoomCard';
import { getPropertiesByPartner, getPropertyById } from '@/infrastructure/services/property.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import { PropertyGridSkeleton } from '@/presentation/components/common/skeleton';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';

const POR_PAGINA = 6;

export default function PropertyContent() {
  const partnerId = useUsuarioId();
  const [mostrarRegistro, setMostrarRegistro] = useState(false);

  const consultar = useCallback(
    async (parametros) => {
      const respuesta = await getPropertiesByPartner(partnerId, parametros);
      // Compatibilidad con APIs anteriores que aún no incluyen el total.
      const propiedades = await Promise.all((respuesta.propiedades ?? []).map(async (propiedad) => {
        if (propiedad.total_cuartos != null) return propiedad;
        try {
          const detalle = await getPropertyById(propiedad.propiedad_id);
          const cuartos = detalle.propiedad?.cuartos;
          return Array.isArray(cuartos) ? { ...propiedad, total_cuartos: cuartos.length } : propiedad;
        } catch {
          return propiedad;
        }
      }));
      return { ...respuesta, propiedades };
    },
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

      <div className={mostrarRegistro || (!cargando && !propiedades.length) ? 'mx-auto max-w-7xl px-4 py-6 sm:px-8' : 'mx-auto w-full max-w-[1055px] px-4 pt-8 pb-4 sm:px-5'}>
      {!mostrarRegistro && propiedades.length > 0 && (
        <div className="flex justify-end mb-[18px]">
          <Button variant="outline"
            className="inline-flex h-9 min-h-9 w-[110px] px-2 py-0 items-center justify-center gap-1.5 rounded border border-secondary bg-white text-sm font-semibold text-black transition-colors hover:bg-gray-100"
            onClick={() => setMostrarRegistro(true)}
          >
            Registrar <FiPlus size={16} aria-hidden="true" />
          </Button>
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
          <div className="grid grid-cols-1 justify-items-center gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
