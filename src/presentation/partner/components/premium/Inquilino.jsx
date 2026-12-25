import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/presentation/components/common/Button';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { useHecho } from '@/presentation/hooks/useHecho';
import { borrarInquilino, consultarInquilino, crearInquilino, editarInquilino } from '@/infrastructure/services/premium.service';
import ConfirmModal from '../ConfirmModal';
import { TablaAlquileres } from './Listados';
import { Campo, Fallo } from './piezas';
import { datosDe, useEnvio, usePremium } from './contexto';
import { tp } from '@/i18n/panel';

function Ficha({ inquilino: i, borrable }) {
  const { activo } = usePremium();
  const navegar = useNavigate();
  const conClave = useClaveOperacion();
  const { ocupado, error, enviar } = useEnvio();
  const [hecho, celebrar] = useHecho();
  const [borrando, preguntar] = useState(false);
  const guardar = (e) => {
    const datos = datosDe(e);
    enviar(async () => {
      if (i) { await editarInquilino(i.inquilino_id, datos); return celebrar(); }
      const { inquilino_id } = await crearInquilino(conClave(datos));
      navegar(`/IMS/premium/inquilinos/${inquilino_id}`, { replace: true });
    });
  };
  return <form className="ims-superficie premium-form" onSubmit={guardar}>
    <fieldset disabled={!activo}><legend>{i ? i.nombre : tp('Nuevo inquilino')}</legend>
      <Campo titulo={tp('Nombre')} ancho><input name="nombre" required maxLength={120} autoComplete="off" defaultValue={i?.nombre} /></Campo>
      <Campo titulo={tp('Teléfono (opcional)')}><input name="telefono" type="tel" maxLength={30} autoComplete="off" defaultValue={i?.telefono ?? ''} /></Campo>
      <Campo titulo={tp('Correo (opcional)')}><input name="correo" type="email" maxLength={150} autoComplete="off" defaultValue={i?.correo ?? ''} /></Campo>
      <Campo titulo={tp('Nota (opcional)')} ancho><textarea name="nota" rows={2} maxLength={500} defaultValue={i?.nota ?? ''} /></Campo>
    </fieldset>
    <p className="premium-suave">{tp('Solo tú ves estos datos. Anota lo necesario y pide permiso a la persona para guardarlos.')}</p>
    <Fallo>{error}</Fallo>
    {activo && <div className="premium-botones">
      <Button type="submit" busy={ocupado} hecho={hecho && tp('Guardado')}>{tp('Guardar')}</Button>
      {i && <Button variant="outline" to={`/IMS/premium/alquileres/nuevo?inquilino=${i.inquilino_id}`}>{tp('Registrar alquiler')}</Button>}
      {borrable && <Button variant="ghost" onClick={() => preguntar(true)}>{tp('Eliminar')}</Button>}
    </div>}
    <ConfirmModal visible={borrando} onClose={() => preguntar(false)} title={tp('¿Eliminar a este inquilino?')} message={tp('Se borran sus datos y no se pueden recuperar.')} confirmLabel={tp('Eliminar')}
      onConfirm={() => { preguntar(false); enviar(async () => { await borrarInquilino(i.inquilino_id); navegar('/IMS/premium/inquilinos', { replace: true }); }); }} />
  </form>;
}

export function NuevoInquilino() {
  return <div className="premium-pila"><Link className="premium-enlace" to="/IMS/premium/inquilinos">{tp('Todos los inquilinos')}</Link><Ficha /></div>;
}

export default function Inquilino() {
  const { id } = useParams();
  const consulta = useConsulta(useCallback(() => consultarInquilino(id), [id]));
  if (!consulta.datos) return <EstadoCarga consulta={consulta} />;
  return <div className="premium-pila entra">
    <Link className="premium-enlace" to="/IMS/premium/inquilinos">{tp('Todos los inquilinos')}</Link>
    <Ficha key={id} inquilino={consulta.datos.inquilino} borrable />
    <h2 className="premium-titulo">{tp('Sus alquileres')}</h2>
    <TablaAlquileres filtros={{ inquilino: id }} vacio={tp('Todavía no tiene alquileres.')} />
  </div>;
}
