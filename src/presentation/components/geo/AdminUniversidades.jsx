import {useEffect,useState} from 'react';
import {api} from '@/infrastructure/http';
const auth={auth:true};
const base='/geo/admin';
const campo='block w-full rounded-lg border border-gray-300 px-3 py-2';
const boton='rounded-lg bg-primary text-white px-4 py-2';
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
 async function ejecutar(accion){if(ocupado)return;setOcupado(true);setAviso('');try{await accion();await cargar();if(sedeId)setAccesos((await api.get(base+'/sedes/'+sedeId+'/accesos',auth)).accesos);setAviso('Cambios guardados.')}catch(e){setAviso(e.message)}finally{setOcupado(false)}}
 function guardarUni(e){e.preventDefault();const d=datos(e);ejecutar(()=>uni?api.put(base+'/universidades/'+uniId,{...d,activa:d.activa==='true'},auth):api.post(base+'/universidades',d,auth))}
 function guardarSede(e){e.preventDefault();const d=datos(e);ejecutar(()=>sede?api.put(base+'/sedes/'+sedeId,{...d,activa:d.activa==='true'},auth):api.post(base+'/universidades/'+uniId+'/sedes',d,auth))}
 function guardarAcceso(e){e.preventDefault();const d=datos(e);ejecutar(()=>acceso?api.put(base+'/accesos/'+accesoId,{...d,activo:d.activo==='true'},auth):api.post(base+'/sedes/'+sedeId+'/accesos',d,auth))}
 async function calcularLote(){
  if(ocupado)return;setOcupado(true);
  try{const r=await api.post(base+'/sedes/'+sedeId+'/calcular-rutas',{modo:modoRuta,desde:cursor},auth);setCursor(r.siguiente??0);setAviso(r.resultados.filter(x=>x.ok).length+' rutas calculadas de '+r.resultados.length+(r.siguiente!=null?'. Pulsa nuevamente para continuar.':'. Fin del listado.'))}
  catch(e){setAviso(e.message)}finally{setOcupado(false)}
 }
 return <section className="space-y-6">
  <h2 className="text-xl font-bold">Universidades y sedes</h2>
  {aviso&&<p role="status" className="rounded-lg bg-slate-50 p-3">{aviso}</p>}
  <div className="grid gap-5 lg:grid-cols-2">
   <div className="space-y-4 rounded-xl border bg-white p-5">
    <label className="grid gap-1">Universidad<select className={campo} value={uniId} onChange={e=>{setUniId(e.target.value);setSedeId('')}}><option value="">Nueva universidad</option>{unis.map(u=><option key={u.universidad_id} value={u.universidad_id}>{u.nombre}</option>)}</select></label>
    <form key={uniId} onSubmit={guardarUni} className="space-y-3"><Campo nombre="nombre" titulo="Nombre" valor={uni?.nombre}/><Campo nombre="sigla" titulo="Sigla" valor={uni?.sigla}/>
    {uni&&<label>Estado<select className={campo} name="activa" defaultValue={String(uni.activa)}><option value="true">Activa</option><option value="false">Inactiva</option></select></label>}<button className={boton} disabled={ocupado}>Guardar universidad</button></form>
   </div>
   {uni&&<div className="space-y-4 rounded-xl border bg-white p-5">
    <label className="grid gap-1">Sede<select className={campo} value={sedeId} onChange={e=>setSedeId(e.target.value)}><option value="">Nueva sede</option>{uni.sedes.map(s=><option key={s.sede_id} value={s.sede_id}>{s.nombre}</option>)}</select></label>
    <form key={uniId+':'+sedeId} className="space-y-3" onSubmit={guardarSede}><Campo nombre="nombre" titulo="Nombre" valor={sede?.nombre}/><Campo nombre="direccion" titulo="Dirección" valor={sede?.direccion}/>
     <div className="grid grid-cols-2 gap-3"><Campo nombre="latitud" titulo="Latitud" numero valor={sede?.latitud}/><Campo nombre="longitud" titulo="Longitud" numero valor={sede?.longitud}/></div>
     {['departamento','provincia','distrito','fuente'].map(k=><label key={k} className="block capitalize">{k}<input className={campo} name={k} defaultValue={sede?.[k]||''}/></label>)}
     {sede&&<label>Estado<select className={campo} name="activa" defaultValue={String(sede.activa)}><option value="true">Activa</option><option value="false">Inactiva</option></select></label>}
     <button className={boton} disabled={ocupado}>Guardar sede</button></form>
   </div>}
   {sede&&<div className="space-y-3 rounded-xl border bg-white p-5">
    <h3 className="font-semibold">Actualizar tiempos de traslado</h3><p className="text-sm">Calcula recorridos de tres propiedades por lote para habilitar el filtro de tiempo.</p>
    <select className={campo} value={modoRuta} onChange={e=>{setModoRuta(e.target.value);setCursor(0)}}><option value="peatonal">A pie</option><option value="vehicular">En automóvil</option></select>
    <button type="button" className={boton} onClick={calcularLote} disabled={ocupado}>Calcular rutas {cursor>0?'siguientes':''}</button>
   </div>}
   {sede&&<div className="space-y-4 rounded-xl border bg-white p-5">
    <label>Acceso<select className={campo} value={accesoId} onChange={e=>setAccesoId(e.target.value)}><option value="">Nuevo acceso</option>{accesos.map(a=><option key={a.acceso_id} value={a.acceso_id}>{a.nombre}</option>)}</select></label>
    <form key={sedeId+':'+accesoId} className="space-y-3" onSubmit={guardarAcceso}><Campo nombre="nombre" titulo="Nombre del acceso" valor={acceso?.nombre}/><label>Tipo<select className={campo} name="tipo" defaultValue={acceso?.tipo||'ambos'}><option value="ambos">Ambos</option><option value="peatonal">Peatonal</option><option value="vehicular">Vehicular</option></select></label>
     <div className="grid grid-cols-2 gap-3"><Campo nombre="latitud" titulo="Latitud" numero valor={acceso?.latitud||sede.latitud}/><Campo nombre="longitud" titulo="Longitud" numero valor={acceso?.longitud||sede.longitud}/></div>
     {acceso&&<label>Estado<select className={campo} name="activo" defaultValue={String(acceso.activo)}><option value="true">Activo</option><option value="false">Inactivo</option></select></label>}
     <button className={boton} disabled={ocupado}>Guardar acceso</button></form>
   </div>}
  </div>
  <h3 className="font-semibold">Sugerencias pendientes</h3>
  {!propuestas.length&&<p>No hay sugerencias pendientes.</p>}
  {propuestas.map(p=><form key={p.propuesta_id} className="rounded-xl border bg-white p-4 space-y-2" onSubmit={e=>{e.preventDefault();const d=datos(e);ejecutar(()=>api.put(base+'/propuestas/'+p.propuesta_id,{estado:'aprobada',universidad_id:d.universidad_id},auth))}}><p>{p.universidad} · {p.sede} ({p.latitud}, {p.longitud})</p><label>Asociar a universidad existente<select className={campo} name="universidad_id" required><option value="">Seleccionar</option>{unis.filter(u=>u.activa).map(u=><option key={u.universidad_id} value={u.universidad_id}>{u.nombre}</option>)}</select></label><div className="flex gap-3"><button className={boton} disabled={ocupado}>Aprobar</button><button type="button" disabled={ocupado} className="underline" onClick={()=>ejecutar(()=>api.put(base+'/propuestas/'+p.propuesta_id,{estado:'rechazada'},auth))}>Rechazar</button></div></form>)}
 </section>
}
