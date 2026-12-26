import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiBell, FiX } from 'react-icons/fi';
import { regionActiva } from '@/i18n';
import { api } from '@/infrastructure/http';
import { useChat } from '@/presentation/contexts/ChatContext';

const ruta = '/pagos/directos/avisos';
const opciones = { auth: true };

function Bandeja({ datos, cerrar, cargar, fallo }) {
  const dialogo = useRef(null);
  const { t } = useTranslation();
  const { verConversacion, setAbierto } = useChat();
  const navegar = useNavigate();
  const [ocupado, esperar] = useState(false);
  const [error, avisar] = useState('');
  useEffect(() => {
    const nodo = dialogo.current;
    nodo.showModal();
    return () => nodo.close();
  }, []);

  async function leer(aviso) {
    esperar(true);
    avisar('');
    try {
      if (!aviso || !aviso.leido_en) {
        const id = aviso?.id ?? Math.max(...datos.avisos.map(a => a.id));
        await api.post(ruta+'/'+id+'/leido', { todos: !aviso }, opciones);
        cargar();
      }
      if (!aviso) return;
      cerrar();
      if (aviso.conversacion_id && aviso.tipo !== 'comision') {
        setAbierto(true);
        verConversacion(aviso.conversacion_id);
      } else {
        navegar(aviso.tipo === 'revisionMensual' ? '/IMS/admin/comisiones' : '/IMS/room#comisiones');
      }
    } catch (e) { avisar(e.message); }
    finally { esperar(false); }
  }

  return createPortal(<dialog ref={dialogo} aria-labelledby="titulo-avisos" onCancel={cerrar}
    className="m-auto max-h-[82dvh] w-[94vw] max-w-md rounded-2xl bg-white text-stone-900 shadow-2xl backdrop:bg-black/40">
    <div className="sticky top-0 z-10 space-y-2 border-b border-stone-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold" id="titulo-avisos">{t('avisos.titulo')}</h2>
        <button type="button" className="rounded-full bg-stone-100 p-2" aria-label={t('avisos.cerrar')} onClick={cerrar}><FiX /></button>
      </div>
      {datos.pendientes > 0 && <button type="button" disabled={ocupado} className="text-sm underline" onClick={() => leer(null)}>{t('avisos.todos')}</button>}
    </div>
    {(error || fallo) && <p role="alert" className="p-4">{error || fallo}</p>}
    {!datos.avisos.length && !fallo && <p className="p-6">{t('avisos.vacio')}</p>}
    <ul className="divide-y divide-stone-100">{datos.avisos.map(a =>
      <li key={a.id}><button disabled={ocupado} type="button" onClick={() => leer(a)}
        className={'flex w-full gap-3 p-4 text-left hover:bg-stone-100 '+(a.leido_en ? '' : 'bg-orange-50')}>
        <span aria-hidden className={'mt-2 size-2 shrink-0 rounded-full '+(a.leido_en ? 'bg-stone-300' : 'bg-orange-600')} />
        <span>
          <span className="block font-semibold">{t('avisos.'+a.tipo)}</span>
          <span className="block text-sm">{a.detalle}</span>
          <time dateTime={a.creado_en} className="text-xs text-stone-600">{new Date(a.creado_en).toLocaleString(regionActiva(),{dateStyle:'medium',timeStyle:'short',timeZone:'America/Lima'})}</time>
        </span>
      </button></li>)}</ul>
  </dialog>, document.body);
}

export default function Avisos() {
  const { t } = useTranslation();
  const [datos, guardar] = useState({ avisos:[], pendientes:0 });
  const [abierta, abrir] = useState(false);
  const [error, avisar] = useState('');
  const secuencia = useRef(0);
  const cargar = useCallback(async () => {
    const pedido = ++secuencia.current;
    try {
      const res = await api.get(ruta,opciones);
      if (secuencia.current === pedido && Array.isArray(res?.avisos)) {
        guardar(res);
        avisar('');
      }
    } catch (e) { if (secuencia.current === pedido) avisar(e.message); }
  }, []);
  useEffect(() => {
    const refrescar = () => { if (!document.hidden) cargar(); };
    refrescar();
    const timer = setInterval(refrescar,30000);
    document.addEventListener('visibilitychange',refrescar);
    return () => {
      ++secuencia.current;
      clearInterval(timer);
      document.removeEventListener('visibilitychange',refrescar);
    };
  },[cargar]);
  return <>
    <button type="button" aria-label={t('avisos.titulo')+' ('+datos.pendientes+')'} aria-haspopup="dialog"
      className="relative grid size-10 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-900"
      onClick={() => { cargar(); abrir(true); }}>
      <FiBell size={19} />
      {datos.pendientes>0 && <span className="absolute -top-1 -right-1 rounded-full bg-orange-700 px-1.5 text-xs text-white">{datos.pendientes}</span>}
    </button>
    {abierta && <Bandeja cerrar={() => abrir(false)} datos={datos} fallo={error} cargar={cargar} />}
  </>;
}
