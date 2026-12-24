import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { universidades } from '@/infrastructure/services/geo.service';

export default function SelectorUniversidad({universidadId='', sedeId='', onChange, soloSede=false, soloConCuartos=false, vacio}) {
 const {t}=useTranslation();
 const [datos,setDatos]=useState([]);
 const [error,setError]=useState(false);
 useEffect(() => {
  let vivo = true;
  setError(false);
  universidades(soloConCuartos)
   .then(d => { if (vivo) setDatos(d.universidades || []); })
   .catch(() => { if (vivo) setError(true); });
  return () => { vivo = false; };
 }, [soloConCuartos]);
 const universidad=datos.find(u=>String(u.universidad_id)===String(universidadId)) || (!universidadId && sedeId ? datos.find(u=>u.sedes.some(s=>String(s.sede_id)===String(sedeId))) : null);
 const idUniversidad=universidad?.universidad_id||universidadId;
 const sedes=soloSede?datos.flatMap(u=>u.sedes.map(s=>({...s,etiqueta:u.sigla+' · '+s.nombre}))):universidad?.sedes||[];
 return <div className="grid gap-3">
  {!soloSede&&<label className="grid gap-1">{t('geo.universidad')}<select className="rounded-lg border border-gray-300 p-2 bg-white" value={idUniversidad} onChange={e=>onChange(e.target.value,'')}>
   <option value="">{vacio||t('geo.todas')}</option>{datos.map(u=><option key={u.universidad_id} value={u.universidad_id}>{u.nombre}</option>)}
  </select></label>}
  {(soloSede||universidad)&&<label className="grid gap-1">{t('geo.sede')}<select className="rounded-lg border border-gray-300 p-2 bg-white" value={sedeId} onChange={e=>onChange(idUniversidad,e.target.value)}>
   <option value="">{vacio||t('geo.todas')}</option>{sedes.map(s=><option key={s.sede_id} value={s.sede_id}>{s.etiqueta||s.nombre}</option>)}
  </select></label>}
  {error&&<small role="status">{t('geo.error')}</small>}
 </div>;
}
