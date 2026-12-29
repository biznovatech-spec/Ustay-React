import { Skeleton } from '@/presentation/components/common/skeleton';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';

// leaflet pesa casi tanto como el resto de la aplicacion: se baja cuando el mapa
// esta por verse, no al abrir la pagina
const MapaLeaflet = lazy(() => import('./MapaLeaflet'));

const Hueco = () => (
  <Skeleton className="h-64 w-full" />
);

const MapSelector = (props) => {
  const sitio = useRef(null);
  const [cerca, llegar] = useState(() => !window.IntersectionObserver);

  useEffect(() => {
    if (cerca) return undefined;
    const vigia = new IntersectionObserver(([entrada]) => entrada.isIntersecting && llegar(true), { rootMargin: '400px' });
    vigia.observe(sitio.current);
    return () => vigia.disconnect();
  }, [cerca]);

  if (!cerca) return <div ref={sitio}><Hueco /></div>;
  return (
    <Suspense fallback={<Hueco />}>
      <MapaLeaflet {...props} />
    </Suspense>
  );
};

export default MapSelector;
