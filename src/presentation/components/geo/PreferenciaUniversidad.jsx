import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import SelectorUniversidad from './SelectorUniversidad';
import {leerPreferencia,guardarPreferencia} from '@/infrastructure/services/geo.service';
import {Button} from '@/presentation/components/common/Button';
import {useHecho} from '@/presentation/hooks/useHecho';
export default function PreferenciaUniversidad(){
 const {t}=useTranslation();const [sede,setSede]=useState('');const [estado,setEstado]=useState('');const [ocupado,ocupar]=useState(false);const [hecho,celebrar]=useHecho();
 useEffect(()=>{let vivo=true;leerPreferencia().then(r=>{if(vivo)setSede(String(r.preferencia?.sede_id||''))}).catch(()=>{if(vivo)setEstado(t('geo.error'))});return()=>{vivo=false}},[t]);
 async function guardar(){setEstado('');ocupar(true);try{await guardarPreferencia(sede||null);celebrar()}catch{setEstado(t('geo.error'))}ocupar(false)}
 return <section className="rounded-xl border border-gray-200 p-4 space-y-3"><h2 className="font-semibold">{t('geo.preferencia')}</h2><SelectorUniversidad soloSede sedeId={sede} onChange={(_u,s)=>setSede(s)}/><Button onClick={guardar} busy={ocupado} hecho={hecho&&t('geo.guardado')}>{t('geo.guardarPreferencia')}</Button>{estado&&<p role="status">{estado}</p>}{sede&&<Link className="block underline" to={"/room?sede="+encodeURIComponent(sede)}>{t("geo.cercanas")}</Link>}</section>
}
