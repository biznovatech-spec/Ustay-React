import {MapContainer,TileLayer,CircleMarker,Popup} from 'react-leaflet';
import {Link} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {rutaCuarto} from '@/shared/rutasCuarto';
import 'leaflet/dist/leaflet.css';
export default function MapaCatalogo({cuartos}){
 const {t}=useTranslation();
 const sitios=cuartos.filter(c=>c.latitud!=null&&c.longitud!=null&&c.latitud!==''&&c.longitud!==''&&Math.abs(Number(c.latitud))<=90&&Math.abs(Number(c.longitud))<=180);
 if(!sitios.length)return <p>{t('geo.sinMapa')}</p>;
 const grupos=new Map();for(const c of sitios){const k=c.propiedad_id;const grupo=grupos.get(k)||[];grupo.push(c);grupos.set(k,grupo)}
 const puntos=[...grupos.values()].map(g=>[Number(g[0].latitud),Number(g[0].longitud)]);
 return <div className="isolate"><MapContainer key={JSON.stringify(puntos)} bounds={puntos} boundsOptions={{padding:[30,30],maxZoom:15}} style={{height:430,width:'100%'}}><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors"/>
 {[...grupos.values()].map(g=><CircleMarker key={g[0].propiedad_id} center={[Number(g[0].latitud),Number(g[0].longitud)]} radius={8} pathOptions={{color:'var(--teja)',fillOpacity:.8}}><Popup><ul>{g.map(c=><li key={c.cuarto_id}><Link to={rutaCuarto(c)}>{c.nombre} · {c.moneda||'PEN'} {c.precio}</Link></li>)}</ul></Popup></CircleMarker>)}
 </MapContainer></div>
}
