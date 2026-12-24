import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import SelectorUniversidad from './SelectorUniversidad';
import {leerPreferencia,guardarPreferencia} from '@/infrastructure/services/geo.service';
export default function PreferenciaUniversidad(){
 const {t}=useTranslation();const [sede,setSede]=useState('');const [estado,setEstado]=useState('');
 useEffect(()=>{let vivo=true;leerPreferencia().then(r=>{if(vivo)setSede(String(r.preferencia?.sede_id||''))}).catch(()=>{if(vivo)setEstado(t('geo.error'))});return()=>{vivo=false}},[t]);
 async function guardar(){setEstado(t('geo.cargando'));try{await guardarPreferencia(sede||null);setEstado(t('geo.guardado'))}catch{setEstado(t('geo.error'))}}
 return <section className="rounded-xl border border-gray-200 p-4 space-y-3"><h2 className="font-semibold">{t('geo.preferencia')}</h2><SelectorUniversidad soloSede sedeId={sede} onChange={(_u,s)=>setSede(s)}/><button type="button" className="rounded-lg bg-primary text-white px-4 py-2" onClick={guardar}>{t('geo.guardarPreferencia')}</button>{estado&&<p role="status">{estado}</p>}{sede&&<Link className="block underline" to={"/room?sede="+encodeURIComponent(sede)}>{t("geo.cercanas")}</Link>}</section>
}
