import { Button } from '@/presentation/components/common/Button';
import { FiChevronDown, FiPlus } from 'react-icons/fi';
import Alert from '@/presentation/components/common/Alert';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { estadoPropiedad } from '../components/property/estado';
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
import { useUsuarioId } from '@/presentation/contexts/AuthContext';

const POR_PAGINA = 6;

export default function RoomContent() {
  const partnerId = useUsuarioId();
  const [aviso, avisar] = useState(null);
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
            pisos: p.n_pisos,
            verificada: estadoPropiedad(p.estado_verificacion) === 'Verificado',
            direccion: p.direccion || p.direccion_completa || `Propiedad ${p.propiedad_id}`,
          }))
        )
      )
      .catch((error) => avisar({ tipo: 'error', mensaje: error.message || 'No se pudieron cargar tus propiedades.' }));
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

  const seleccion = propiedades.find(p => p.id === propiedadId);
  const cuartos = datos?.cuartos || [];

  return (
    <div className='mb-4'>
      <PropertyHeader
        title='Cuartos'
        descripcion='Selecciona una propiedad verificada para registrar nuevos cuartos.'
      />

      {aviso && <Alert type={aviso.tipo} message={aviso.mensaje} onClose={() => avisar(null)} />}
      <div className={mostrarRegistro ? '' : 'mx-auto w-full max-w-[1055px] px-4 pt-8 text-secondary sm:px-5'}>
      {!mostrarRegistro && (
        <div className='mb-[18px] flex items-start justify-between gap-3'>
          <div className="relative min-w-0">
            <select
              name='property'
              id='property'
              aria-label="Propiedad"
              title={seleccion?.direccion || 'Todas las propiedades'}
              className={'h-9 max-w-full appearance-none truncate rounded border border-secondary bg-transparent pl-4 pr-9 text-sm font-medium focus:outline-primary ' + (seleccion ? 'w-72' : 'w-[142px]')}
              value={propiedadId || ''}
              onChange={(evento) => {
                const valor = evento.target.value;
                setPropiedadId(valor === '' ? null : Number(valor));
              }}
            >
              <option value=''>Propiedad</option>
              {propiedades.map((propiedad) => (
                <option key={propiedad.id} value={propiedad.id}>
                  {propiedad.direccion}
                </option>
              ))}
            </select>
            <FiChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-2.5" />
            {seleccion && !seleccion.verificada && <p className="mt-2 text-sm text-amber-800">Esta propiedad requiere verificación.</p>}
          </div>
          <div>
            <Button variant="outline"
              aria-label="Registrar cuarto"
              title={seleccion?.verificada ? 'Registrar cuarto' : 'Selecciona una propiedad verificada'}
              className="inline-flex h-9 min-h-9 w-[110px] px-2 py-0 items-center justify-center gap-1.5 rounded border border-secondary text-sm font-semibold transition-colors enabled:hover:bg-secondary enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-70"
              disabled={!seleccion?.verificada}
              onClick={() => {
                if (!propiedadId) {
                  alert('Selecciona una propiedad antes de registrar un cuarto');
                  return;
                }
                setMostrarRegistro(true);
              }}
            >
              Registrar <FiPlus size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}

      {mostrarRegistro ? (
        <RegisterRoom
          onClose={() => { setMostrarRegistro(false); recargar(); }}
          direccion={seleccion?.direccion}
          pisos={seleccion?.pisos}
          propiedadId={propiedadId}
        />
      ) : cargando ? (
        <PartnerRoomGridSkeleton cards={POR_PAGINA} />
      ) : cuartos.length === 0 ? (
        <div className='text-center my-8'>No hay cuartos registrados para esta propiedad.</div>
      ) : (
        <>
          <div className='grid grid-cols-1 justify-items-center gap-5 sm:grid-cols-2 lg:grid-cols-3'>
            {cuartos.map((cuarto) => (
              <RoomCard
                key={cuarto.cuarto_id}
                cuarto={cuarto}
                avisar={avisar}
                onDeleted={recargar}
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
