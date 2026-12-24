import {useEffect,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {cercanas,proponerSede,descubrirSedes} from '@/infrastructure/services/geo.service';

export default function Cercanas({coords}) {
 const {t}=useTranslation();
 const [estado,setEstado]=useState({});
 const [mostrar,setMostrar]=useState(false);
 const [aviso,setAviso]=useState('');
 const [candidatos,setCandidatos]=useState([]);
 const [buscando,setBuscando]=useState(false);
 const [propuesta,setPropuesta]=useState({universidad:'',sede:'',latitud:'',longitud:''});
 useEffect(()=>{
  if(!coords){setEstado({});return;}
  let vivo=true;
  setEstado({cargando:true});
  const timer=setTimeout(()=>cercanas(coords.lat,coords.lng).then(d=>{if(vivo)setEstado({sedes:d.sedes})}).catch(()=>{if(vivo)setEstado({error:true})}),300);
  return()=>{vivo=false;clearTimeout(timer)};
 },[coords?.lat,coords?.lng]);
 if(!coords)return null;
 async function buscar(){
  setBuscando(true);setAviso('');
  try{const datos=await descubrirSedes(coords.lat,coords.lng);setCandidatos(datos.candidatos);if(!datos.candidatos.length)setAviso(t('geo.sinCandidatos'))}catch{setAviso(t('geo.error'))}finally{setBuscando(false)}
 }
 async function enviarDatos(){
  if(Object.values(propuesta).some(v=>!v.trim())){setAviso(t('geo.error'));return}
  setAviso('');
  try{await proponerSede(propuesta);setAviso(t('geo.propuestaEnviada'));setMostrar(false)}catch{setAviso(t('geo.error'))}
 }
 return <section className="my-4 rounded-lg border border-gray-200 p-4">
  <h3 className="font-semibold">{t('geo.cercanas')}</h3>
  {estado.cargando&&<p role="status">{t('geo.cargando')}</p>}
  {estado.error&&<p role="status">{t('geo.error')}</p>}
  {estado.sedes?.length===0&&<p>{t('geo.sinSedes')}</p>}
  <ul className="mt-2 space-y-2">{estado.sedes?.map(s=><li key={s.sede_id} className="flex justify-between gap-2"><span>{s.sigla} · {s.sede}</span><strong>{s.metros} m · {t('geo.rango'+s.rango_metros)}</strong></li>)}</ul>
  <button type="button" disabled={buscando} className="mt-3 mr-4 underline text-primary" onClick={buscar}>{t(buscando?'geo.cargando':'geo.descubrir')}</button>
  {candidatos.length>0&&<ul className="space-y-1">{candidatos.map(c=><li key={c.fuente}><button type="button" className="underline" onClick={()=>{setPropuesta({universidad:c.nombre,sede:c.nombre,latitud:String(c.latitud),longitud:String(c.longitud)});setMostrar(true)}}>{c.nombre}</button> <a href={c.fuente} target="_blank" rel="noreferrer">OSM</a></li>)}</ul>}
  <button type="button" className="mt-3 underline text-primary" onClick={()=>setMostrar(v=>!v)}>{t('geo.proponer')}</button>
  {mostrar&&<div className="mt-3 grid gap-2"><label>{t('geo.nombreUniversidad')}<input className="block border rounded-lg p-2" value={propuesta.universidad} onChange={e=>setPropuesta({...propuesta,universidad:e.target.value})} required/></label><label>{t('geo.nombreSede')}<input className="block border rounded-lg p-2" value={propuesta.sede} onChange={e=>setPropuesta({...propuesta,sede:e.target.value})} required/></label><label>Latitud de la sede<input className="block border rounded-lg p-2" value={propuesta.latitud} onChange={e=>setPropuesta({...propuesta,latitud:e.target.value})} type="number" step="any" min="-90" max="90" required/></label><label>Longitud de la sede<input className="block border rounded-lg p-2" value={propuesta.longitud} onChange={e=>setPropuesta({...propuesta,longitud:e.target.value})} type="number" step="any" min="-180" max="180" required/></label><button type="button" className="underline" onClick={enviarDatos}>{t('geo.proponer')}</button></div>}
  {aviso&&<p role="status">{aviso}</p>}
 </section>
}
