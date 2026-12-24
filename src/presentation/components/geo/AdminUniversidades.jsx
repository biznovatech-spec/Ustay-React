import {useEffect,useState} from 'react';
import {api} from '@/infrastructure/http';
import { tp } from '@/i18n/panel';
const auth={auth:true};
const base='/geo/admin';
const campo='block w-full rounded-lg border border-gray-300 px-3 py-2';
const boton='ui-button';
const datos=(e)=>Object.fromEntries(new FormData(e.currentTarget));
function Campo({nombre,titulo,valor,numero=false}){return <label className="grid gap-1 text-sm">{titulo}<input className={campo} name={nombre} defaultValue={valor??''} required type={numero?'number':'text'} step={numero?'any':undefined}/></label>}
export default function AdminUniversidades(){
 const [cursor,setCursor]=useState(0),[modoRuta,setModoRuta]=useState('peatonal');
 const [unis,setUnis]=useState([]),[propuestas,setPropuestas]=useState([]),[uniId,setUniId]=useState(''),[sedeId,setSedeId]=useState(''),[accesos,setAccesos]=useState([]),[accesoId,setAccesoId]=useState(''),[aviso,setAviso]=useState(''),[ocupado,setOcupado]=useState(false);
 async function cargar(){
  try{const [u,p]=await Promise.all([api.get(base+'/universidades',auth),api.get(base+'/propuestas',auth)]);setUnis(u.universidades);setPropuestas(p.propuestas)}catch(e){setAviso(e.message)}
 }
 useEffect(()=>{cargar()},[]);
 const uni=unis.find(u=>String(u.universidad_id)===uniId);
 const sede=uni?.sedes.find(s=>String(s.sede_id)===sedeId);
 const acceso=accesos.find(a=>String(a.acceso_id)===accesoId);
 useEffect(()=>{let vivo=true;setAccesos([]);setAccesoId('');setCursor(0);if(sedeId)api.get(base+'/sedes/'+sedeId+'/accesos',auth).then(r=>{if(vivo)setAccesos(r.accesos)}).catch(e=>{if(vivo)setAviso(e.message)});return()=>{vivo=false}},[sedeId]);
 async function ejecutar(accion){if(ocupado)return;setOcupado(true);setAviso('');try{await accion();await cargar();if(sedeId)setAccesos((await api.get(base+'/sedes/'+sedeId+'/accesos',auth)).accesos);setAviso(tp('Cambios guardados.'))}catch(e){setAviso(e.message)}finally{setOcupado(false)}}
 function guardarUni(e){e.preventDefault();const d=datos(e);ejecutar(()=>uni?api.put(base+'/universidades/'+uniId,{...d,activa:d.activa==='true'},auth):api.post(base+'/universidades',d,auth))}
 function guardarSede(e){e.preventDefault();const d=datos(e);ejecutar(()=>sede?api.put(base+'/sedes/'+sedeId,{...d,activa:d.activa==='true'},auth):api.post(base+'/universidades/'+uniId+'/sedes',d,auth))}
 function guardarAcceso(e){e.preventDefault();const d=datos(e);ejecutar(()=>acceso?api.put(base+'/accesos/'+accesoId,{...d,activo:d.activo==='true'},auth):api.post(base+'/sedes/'+sedeId+'/accesos',d,auth))}
 async function calcularLote(){
  if(ocupado)return;setOcupado(true);
  try{const r=await api.post(base+'/sedes/'+sedeId+'/calcular-rutas',{modo:modoRuta,desde:cursor},auth);setCursor(r.siguiente??0);setAviso(tp(r.siguiente!=null?'{{hechas}} rutas calculadas de {{total}}. Pulsa nuevamente para continuar.':'{{hechas}} rutas calculadas de {{total}}. Fin del listado.', { hechas: r.resultados.filter(x=>x.ok).length, total: r.resultados.length }))}
  catch(e){setAviso(e.message)}finally{setOcupado(false)}
 }
 return <section className="space-y-6">
  {aviso&&<p role="status" className="rounded-lg bg-slate-50 p-3">{aviso}</p>}
  <div className="grid gap-5 lg:grid-cols-2">
   <div className="space-y-4 ims-superficie p-6">
    <label className="grid gap-1">{tp('Universidad')}<select className={campo} value={uniId} onChange={e=>{setUniId(e.target.value);setSedeId('')}}><option value="">{tp('Nueva universidad')}</option>{unis.map(u=><option key={u.universidad_id} value={u.universidad_id}>{u.nombre}</option>)}</select></label>
    <form key={uniId} onSubmit={guardarUni} className="space-y-3"><Campo nombre="nombre" titulo={tp('Nombre')} valor={uni?.nombre}/><Campo nombre="sigla" titulo={tp('Sigla')} valor={uni?.sigla}/>
    {uni&&<label>{tp('Estado')}<select className={campo} name="activa" defaultValue={String(uni.activa)}><option value="true">{tp('Activa')}</option><option value="false">{tp('Inactiva')}</option></select></label>}<button className={boton} disabled={ocupado}>{tp('Guardar universidad')}</button></form>
   </div>
   {uni&&<div className="space-y-4 ims-superficie p-6">
    <label className="grid gap-1">{tp('Sede')}<select className={campo} value={sedeId} onChange={e=>setSedeId(e.target.value)}><option value="">{tp('Nueva sede')}</option>{uni.sedes.map(s=><option key={s.sede_id} value={s.sede_id}>{s.nombre}</option>)}</select></label>
    <form key={uniId+':'+sedeId} className="space-y-3" onSubmit={guardarSede}><Campo nombre="nombre" titulo={tp('Nombre')} valor={sede?.nombre}/><Campo nombre="direccion" titulo={tp('Dirección')} valor={sede?.direccion}/>
     <div className="grid grid-cols-2 gap-3"><Campo nombre="latitud" titulo={tp('Latitud')} numero valor={sede?.latitud}/><Campo nombre="longitud" titulo={tp('Longitud')} numero valor={sede?.longitud}/></div>
     {['departamento','provincia','distrito','fuente'].map(k=><label key={k} className="block capitalize">{k}<input className={campo} name={k} defaultValue={sede?.[k]||''}/></label>)}
     {sede&&<label>{tp('Estado')}<select className={campo} name="activa" defaultValue={String(sede.activa)}><option value="true">{tp('Activa')}</option><option value="false">{tp('Inactiva')}</option></select></label>}
     <button className={boton} disabled={ocupado}>{tp('Guardar sede')}</button></form>
   </div>}
   {sede&&<div className="space-y-3 ims-superficie p-6">
    <h3 className="font-semibold">{tp('Actualizar tiempos de traslado')}</h3><p className="text-sm">{tp('Calcula recorridos de tres propiedades por lote para habilitar el filtro de tiempo.')}</p>
    <select className={campo} value={modoRuta} onChange={e=>{setModoRuta(e.target.value);setCursor(0)}}><option value="peatonal">{tp('A pie')}</option><option value="vehicular">{tp('En automóvil')}</option></select>
    <button type="button" className={boton} onClick={calcularLote} disabled={ocupado}>{cursor>0?tp('Calcular rutas siguientes'):tp('Calcular rutas')}</button>
   </div>}
   {sede&&<div className="space-y-4 ims-superficie p-6">
    <label>{tp('Acceso')}<select className={campo} value={accesoId} onChange={e=>setAccesoId(e.target.value)}><option value="">{tp('Nuevo acceso')}</option>{accesos.map(a=><option key={a.acceso_id} value={a.acceso_id}>{a.nombre}</option>)}</select></label>
    <form key={sedeId+':'+accesoId} className="space-y-3" onSubmit={guardarAcceso}><Campo nombre="nombre" titulo={tp('Nombre del acceso')} valor={acceso?.nombre}/><label>{tp('Tipo')}<select className={campo} name="tipo" defaultValue={acceso?.tipo||'ambos'}><option value="ambos">{tp('Ambos')}</option><option value="peatonal">{tp('Peatonal')}</option><option value="vehicular">{tp('Vehicular')}</option></select></label>
     <div className="grid grid-cols-2 gap-3"><Campo nombre="latitud" titulo={tp('Latitud')} numero valor={acceso?.latitud||sede.latitud}/><Campo nombre="longitud" titulo={tp('Longitud')} numero valor={acceso?.longitud||sede.longitud}/></div>
     {acceso&&<label>{tp('Estado')}<select className={campo} name="activo" defaultValue={String(acceso.activo)}><option value="true">{tp('Activo')}</option><option value="false">{tp('Inactivo')}</option></select></label>}
     <button className={boton} disabled={ocupado}>{tp('Guardar acceso')}</button></form>
   </div>}
  </div>
  <h2 className="text-xl font-semibold">{tp('Sugerencias pendientes')}</h2>
  {!propuestas.length&&<p>{tp('No hay sugerencias pendientes.')}</p>}
  {propuestas.map(p=><form key={p.propuesta_id} className="ims-superficie p-6 space-y-2" onSubmit={e=>{e.preventDefault();const d=datos(e);ejecutar(()=>api.put(base+'/propuestas/'+p.propuesta_id,{estado:'aprobada',universidad_id:d.universidad_id},auth))}}><p>{p.universidad} · {p.sede} ({p.latitud}, {p.longitud})</p><label>{tp('Asociar a universidad existente')}<select className={campo} name="universidad_id" required><option value="">{tp('Seleccionar')}</option>{unis.filter(u=>u.activa).map(u=><option key={u.universidad_id} value={u.universidad_id}>{u.nombre}</option>)}</select></label><div className="flex gap-3"><button className={boton} disabled={ocupado}>{tp('Aprobar')}</button><button type="button" disabled={ocupado} className="underline" onClick={()=>ejecutar(()=>api.put(base+'/propuestas/'+p.propuesta_id,{estado:'rechazada'},auth))}>{tp('Rechazar')}</button></div></form>)}
 </section>
}
