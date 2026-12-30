import { MapContainer, TileLayer, Marker, Polyline, CircleMarker, useMapEvents, useMap } from 'react-leaflet';
import { useMemo, useEffect, useRef } from 'react';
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

// Encuadra el recorrido entero; al quitarlo, el mapa vuelve al cuarto
function EncuadrarRuta({ puntos, centro }) {
  const map = useMap();
  useEffect(() => {
    if (puntos?.length > 1) map.fitBounds(puntos, { padding: [28, 28] });
    else if (centro) map.setView(centro, 16);
  }, [puntos, centro, map]);
  return null;
}

// Leaflet fija estos controles al montar: con un recorrido encima hay que reabrirlos a mano
function Manejo({ quieto }) {
  const map = useMap();
  const botones = useRef(null);
  useEffect(() => {
    const partes = [map.dragging, map.scrollWheelZoom, map.doubleClickZoom, map.touchZoom];
    partes.forEach((p) => (quieto ? p?.disable() : p?.enable()));
    // el mapa nace sin los botones de zoom, asi que hay que crearlos la primera vez que hacen falta
    if (quieto) {
      botones.current?.remove();
      botones.current = null;
    } else if (!botones.current && !map.zoomControl) {
      botones.current = L.control.zoom().addTo(map);
    }
  }, [quieto, map]);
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

export default function MapaLeaflet({ selectedCoords, onSelect, readOnly = false, ruta = null }) {
  const center = selectedCoords || defaultCenter;
  const customIcon = useMemo(() => createReactIcon(), []);
  const puntos = useMemo(
    () => (ruta?.coordinates?.length > 1 ? ruta.coordinates.map(([lng, lat]) => [lat, lng]) : null),
    [ruta]
  );
  // con un recorrido dibujado hace falta moverse por el mapa, aunque la ficha sea de solo lectura
  const quieto = readOnly && !puntos;

  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden">
      <MapContainer
        center={center}
        zoom={16}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={!quieto}
        dragging={!quieto}
        doubleClickZoom={!quieto}
        zoomControl={!quieto}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <Manejo quieto={quieto} />
        {puntos ? <EncuadrarRuta puntos={puntos} centro={selectedCoords} /> : <RecenterMap latlng={selectedCoords} />}

        {puntos && <>
          <Polyline positions={puntos} pathOptions={{ color: 'var(--teja)', weight: 5 }} />
          <CircleMarker center={puntos.at(-1)} radius={7} />
        </>}

        {readOnly ? (
          selectedCoords && <Marker position={selectedCoords} icon={customIcon} />
        ) : (
          <ClickToAddMarker onSelect={onSelect} markerPos={selectedCoords} />
        )}
      </MapContainer>
    </div>
  );
}
