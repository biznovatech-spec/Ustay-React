import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { rutaUniversitaria } from '@/infrastructure/services/geo.service';

// El recorrido se dibuja en el mapa de la ubicacion: aqui solo va el control y el resumen
export default function Recorrido({ casa, onRuta }) {
 const {t,i18n}=useTranslation();
 const sedes=casa.sedes?.filter(s=>s.sede_id)||[];
 const [sede,setSede]=useState('');
 const [modo,setModo]=useState('peatonal');
 const [estado,setEstado]=useState({});
 const solicitud=useRef(0);
 const aviso=useRef(onRuta);
 useEffect(()=>{aviso.current=onRuta});
 // al salir de la ficha el mapa vuelve a quedarse con el cuarto
 useEffect(()=>()=>aviso.current?.(null),[]);
 if(!casa.propiedad_id||!sedes.length)return null;
 const elegida=sedes.find(s=>String(s.sede_id)===String(sede))||sedes[0];
 async function calcular(){
  const id=++solicitud.current;setEstado({cargando:true});
  try{
   const ruta=await rutaUniversitaria(casa.propiedad_id,elegida.sede_id,modo);
   if(id===solicitud.current){setEstado({ruta});aviso.current?.(ruta.geometria)}
  }
  catch{if(id===solicitud.current){setEstado({error:true});aviso.current?.(null)}}
 }
 const limpiar=()=>{solicitud.current++;setEstado({});aviso.current?.(null)};
 const formato=n=>n.toLocaleString(i18n.language,{maximumFractionDigits:1});
 return <div className="mb-4 space-y-3 rounded-lg border border-gray-200 p-4">
  <h3 className="font-semibold">{t('geo.recorrido')}</h3>
  <label className="grid gap-1">{t('geo.sede')}<select className="border rounded-lg p-2" value={elegida.sede_id} onChange={e=>{setSede(e.target.value);limpiar()}}>
   {sedes.map(s=><option key={s.sede_id} value={s.sede_id}>{s.sigla} · {s.sede}</option>)}
  </select></label>
  <label className="grid gap-1">{t('geo.modo')}<select className="border rounded-lg p-2" value={modo} onChange={e=>{setModo(e.target.value);limpiar()}}><option value="peatonal">{t('geo.pie')}</option><option value="vehicular">{t('geo.auto')}</option></select></label>
  <button type="button" data-variant="outline" className="ui-button w-full" disabled={estado.cargando} onClick={calcular}>{t(estado.cargando?'geo.cargando':'geo.calcular')}</button>
  {estado.error&&<p role="alert">{t('geo.rutaNoDisponible')} <a className="underline" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?api=1&origin='+casa.latitud+','+casa.longitud+'&destination='+elegida.latitud+','+elegida.longitud+'&travelmode='+(modo==='peatonal'?'walking':'driving')}>{t('geo.abrirMapa')}</a></p>}
  {estado.ruta&&<>
   <p role="status" className="font-semibold">{formato(estado.ruta.metros/1000)} km · {formato(estado.ruta.segundos/60)} min</p>
   <p className="text-sm">{estado.ruta.acceso||t('geo.destinoSede')}</p>
  </>}
 </div>
}
