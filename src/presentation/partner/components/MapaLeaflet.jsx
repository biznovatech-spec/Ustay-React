import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { useMemo, useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Ñaña por defecto
const defaultCenter = { lat: -11.9887986, lng: -76.8399675 };

// El pin de la marca: gota naranja con borde blanco para que se lea sobre cualquier mapa
const PIN = `<svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true">
  <path d="M12 22.2c-4.4-4.1-7.4-7.9-7.4-12a7.4 7.4 0 0 1 14.8 0c0 4.1-3 7.9-7.4 12z" fill="var(--naranja)" stroke="white" stroke-width="1.6"/>
  <circle cx="12" cy="10.2" r="2.7" fill="white"/></svg>`;

const createReactIcon = () =>
  L.divIcon({
    html: PIN,
    className: '',
    iconSize: [38, 38],
    iconAnchor: [19, 36],
  });

// Centra el mapa si cambia la coordenada seleccionada
function RecenterMap({ latlng }) {
  const map = useMap();
  useEffect(() => {
    if (latlng) map.setView(latlng);
  }, [latlng, map]);
  return null;
}

function ClickToAddMarker({ onSelect, markerPos }) {
  const customIcon = useMemo(() => createReactIcon(), []);

  useMapEvents({
    click(e) {
      onSelect(e.latlng);
    },
  });

  return markerPos ? <Marker position={markerPos} icon={customIcon} /> : null;
}

export default function MapaLeaflet({ selectedCoords, onSelect, readOnly = false }) {
  const center = selectedCoords || defaultCenter;
  const customIcon = useMemo(() => createReactIcon(), []);

  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden">
      <MapContainer
        center={center}
        zoom={16}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={!readOnly}
        dragging={!readOnly}
        doubleClickZoom={!readOnly}
        zoomControl={!readOnly}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <RecenterMap latlng={selectedCoords} />

        {readOnly ? (
          selectedCoords && <Marker position={selectedCoords} icon={customIcon} />
        ) : (
          <ClickToAddMarker onSelect={onSelect} markerPos={selectedCoords} />
        )}
      </MapContainer>
    </div>
  );
}
