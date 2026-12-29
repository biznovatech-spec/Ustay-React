import { useCallback, useId, useState } from 'react';
import { api, consultaDe } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { useDebounce } from '@/presentation/hooks/useDebounce';
import EstadoCarga from './EstadoCarga';
import { acceso, campo, cifra } from './comun';
import { tp } from '@/i18n/panel';

// se elige por su nombre; el numero de cuenta no hace falta saberlo
export default function BuscarPartner({ elegido, elegir }) {
  const id = useId();
  const [texto, escribir] = useState('');
  const buscar = useDebounce(texto.trim(), 250);
  const consulta = useConsulta(
    useCallback(() => api.get('/ims/admin/partners' + consultaDe({ buscar, pagina: 1, porPagina: 5 }), acceso), [buscar]),
    { activo: Boolean(buscar) && !elegido });
  if (elegido) return <div className="ims-elegido">
    <span><strong>{elegido.nombre}</strong><small>{tp('Tiene {{puntos}} puntos', { puntos: cifra(elegido.puntos) })}</small></span>
    <Button size="sm" variant="ghost" onClick={() => { escribir(''); elegir(null); }}>{tp('Cambiar')}</Button>
  </div>;
  const items = buscar && !consulta.cargando ? consulta.datos?.items : undefined;
  return <div className="grid gap-1 text-sm font-semibold">
    <label htmlFor={id}>{tp('Partner')}</label>
    <input id={id} className={campo} type="search" autoComplete="off" maxLength={120} placeholder={tp('Busca por nombre o correo')}
      value={texto} onChange={e => escribir(e.target.value)} onKeyDown={e => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        if (items?.length) elegir(items[0]);
      }} />
    {buscar && (items && !consulta.error
      ? items.length ? <ul className="ims-sugerencias" aria-label={tp('Partners encontrados')}>{items.map(p => <li key={p.partner_id}>
          <button type="button" onClick={() => elegir(p)}><span>{p.nombre}<small>{p.correo}</small></span><small>{tp('{{puntos}} puntos', { puntos: cifra(p.puntos) })}</small></button>
        </li>)}</ul> : <p role="status" className="font-normal text-suave">{tp('Nadie con ese nombre o correo.')}</p>
      : <div className="font-normal"><EstadoCarga consulta={consulta} /></div>)}
  </div>;
}
