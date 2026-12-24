import { useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { fetchFiltrosCuarto, fetchRooms } from '@/infrastructure/services/room.service';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { useDebounce } from '@/presentation/hooks/useDebounce';

export const ORDENES = [
  { clave: 'cercania', orden: 'cercania', direccion: 'asc', Icono: FaArrowUp },
  { clave: 'precioAlto', orden: 'precio', direccion: 'desc', Icono: FaArrowDown },
  { clave: 'precioBajo', orden: 'precio', direccion: 'asc', Icono: FaArrowUp },
  { clave: 'valoracionAlta', orden: 'valoracion', direccion: 'desc', Icono: FaArrowDown },
  { clave: 'valoracionBaja', orden: 'valoracion', direccion: 'asc', Icono: FaArrowUp },
];

const SIN_FILTROS = { tipo: '', periodo: '', precio: null, zonas: [], valoraciones: [], servicios: [], universidadId:'', sedeId:'', distanciaMax:'', minutosMax:'', modoRuta:'peatonal' };

// todo el estado del buscador: filtros, orden, busqueda y la pagina que pide el servidor
export const useListadoCuartos = (porPagina = 9) => {
  const [params] = useSearchParams();
  const [filtros, setFiltros] = useState(() => ({
    ...SIN_FILTROS, tipo: params.get('tipo') || '', zonas: params.getAll('zona'), sedeId: params.get('sede') || '',
  }));
  const [orden, setOrden] = useState({ orden: '', direccion: '' });
  const [texto, setTexto] = useState(() => params.get('buscar') || '');
  const [opciones, setOpciones] = useState(null);

  const busqueda = useDebounce(texto, 400);

  useEffect(() => {
    fetchFiltrosCuarto()
      .then(setOpciones)
      .catch(() => setOpciones(null));
  }, []);

  const parametros = useMemo(
    () => ({
      universidadId: filtros.universidadId,
      sedeId: filtros.sedeId,
      distanciaMax: filtros.distanciaMax,
      minutosMax: filtros.minutosMax,
      modoRuta: filtros.minutosMax ? filtros.modoRuta : undefined,
      tipo: filtros.tipo,
      periodo: filtros.periodo,
      precioMin: filtros.precio?.[0],
      precioMax: filtros.precio?.[1],
      zonas: filtros.zonas,
      valoraciones: filtros.valoraciones,
      servicios: filtros.servicios,
      buscar: busqueda.trim(),
      orden: orden.orden,
      direccion: orden.direccion,
    }),
    [filtros, busqueda, orden]
  );

  const pagina = usePaginado(fetchRooms, { porPagina, parametros });

  // pulsar el orden activo lo quita y devuelve el listado a su orden natural
  const cambiarOrden = (opcion) => {
    const activo = orden.orden === opcion.orden && orden.direccion === opcion.direccion;
    setOrden(activo ? { orden: '', direccion: '' } : { orden: opcion.orden, direccion: opcion.direccion });
  };

  return {
    ...pagina,
    cuartos: pagina.datos?.cuartos || [],
    filtros,
    aplicarFiltros: setFiltros,
    limpiar: () => { setFiltros(SIN_FILTROS); setTexto(''); },
    orden,
    cambiarOrden,
    texto,
    setTexto,
    opciones,
  };
};
