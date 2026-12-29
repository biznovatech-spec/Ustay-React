import { MapContainer, TileLayer, Polyline, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
export default function RutaMapa({geometria}) {
 const puntos=geometria.coordinates.map(([lng,lat])=>[lat,lng]);
 if(puntos.length<2)return null;
 return <div className="isolate"><MapContainer key={JSON.stringify([puntos[0],puntos.at(-1)])} bounds={puntos} boundsOptions={{padding:[24,24]}} style={{height:320,width:'100%'}}>
  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors"/>
  <Polyline positions={puntos} pathOptions={{color:'var(--teja)',weight:5}}/>
  {[puntos[0],puntos.at(-1)].map((p,i)=><CircleMarker key={i} center={p} radius={7}/>)}
 </MapContainer></div>
}
