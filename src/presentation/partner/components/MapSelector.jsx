import { lazy, Suspense } from 'react';

// leaflet pesa casi tanto como el resto de la aplicacion: se baja al abrir una
// pantalla con mapa, no en la portada
const MapaLeaflet = lazy(() => import('./MapaLeaflet'));

const Hueco = () => (
  <div className="h-64 w-full animate-pulse rounded-lg bg-gray-200" aria-hidden="true" />
);

const MapSelector = (props) => (
  <Suspense fallback={<Hueco />}>
    <MapaLeaflet {...props} />
  </Suspense>
);

export default MapSelector;
