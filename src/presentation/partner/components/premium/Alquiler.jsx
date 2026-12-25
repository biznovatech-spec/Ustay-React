import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Button } from '@/presentation/components/common/Button';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { fecha } from '@/presentation/components/supervision/comun';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { anularAlquiler, cerrarAlquiler, consultarAlquiler, renovarAlquiler } from '@/infrastructure/services/premium.service';
import { importe } from '@/shared/busqueda';
import { listarEquipamiento } from '@/shared/equipamiento';
import { diaDePeru } from '@/shared/fechas';
import Inventario from './Inventario';
import Mensualidad from './Mensualidad';
import { finDe } from './NuevoAlquiler';
import { Campo, EstadoPremium, Fallo } from './piezas';
import { datosDe, useEnvio, usePremium } from './contexto';
import { tp } from '@/i18n/panel';

function Acciones({ alquiler: a, actualizar }) {
  const [forma, abrir] = useState(null);
  const { ocupado, error, enviar } = useEnvio();
  const conClave = useClaveOperacion();
  const hoy = diaDePeru(new Date());
  const tope = a.fin < hoy ? a.fin : hoy;
  const siguiente = new Date(Date.parse(a.fin + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
  const hacer = (tarea) => (e) => { const datos = datosDe(e); enviar(async () => { await tarea(datos); abrir(null); await actualizar(); }); };
  const pie = (texto) => <div className="premium-botones premium-ancho"><Button type="submit" busy={ocupado}>{texto}</Button><Button variant="ghost" onClick={() => abrir(null)}>{tp('Volver')}</Button></div>;
  const boton = (cual, texto) => <Button variant="outline" aria-expanded={forma === cual} onClick={() => abrir(forma === cual ? null : cual)}>{texto}</Button>;

  return <section className="ims-superficie premium-caja">
    <h2>{tp('Cambios en el alquiler')}</h2>
    <div className="premium-botones">
      {boton('renovar', tp('Renovar'))}
      {a.estado !== 'proximo' && boton('cerrar', tp('Cerrar alquiler'))}
      {boton('anular', tp('Anular registro'))}
    </div>
    {forma === 'renovar' && <form className="premium-campos" onSubmit={hacer((d) => renovarAlquiler(a.alquiler_id, conClave(d, a.fin)))}>
      <Campo titulo={tp('Nueva fecha de fin')}><input name="fin" type="date" required min={siguiente} defaultValue={finDe(siguiente, 6)} /></Campo>
      <Campo titulo={tp('Alquiler al mes desde entonces')}><input name="importe" inputMode="decimal" required pattern="\d{1,8}(\.\d{1,2})?" title={tp('Un número con hasta dos decimales')} defaultValue={a.importe} /></Campo>
      {pie(tp('Guardar renovación'))}
    </form>}
    {forma === 'cerrar' && <form className="premium-campos" onSubmit={hacer((d) => cerrarAlquiler(a.alquiler_id, d))}>
      <p className="premium-ancho premium-suave">{tp('Las mensualidades sin pagos que empiezan después de la salida se anulan. Lo demás se conserva y puedes seguir cobrando lo que deba.')}</p>
      <Campo titulo={tp('Día de salida')}><input name="salida" type="date" required min={a.inicio} max={tope} defaultValue={tope} /></Campo>
      {Number(a.garantia) > 0 && <Campo titulo={tp('Garantía que devolviste')} ayuda={tp('De {{importe}}', { importe: importe(a.garantia, a.moneda) })}><input name="garantia_devuelta" inputMode="decimal" required pattern="\d{1,8}(\.\d{1,2})?" title={tp('Un número con hasta dos decimales')} defaultValue={a.garantia} /></Campo>}
      <Campo titulo={tp('Cómo quedó el cuarto (opcional)')} ancho><textarea name="motivo" rows={2} maxLength={300} /></Campo>
      {pie(tp('Cerrar alquiler'))}
    </form>}
    {forma === 'anular' && <form className="premium-campos" onSubmit={hacer((d) => anularAlquiler(a.alquiler_id, d))}>
      <p className="premium-ancho premium-suave">{tp('Úsalo si lo registraste por error o no llegó a darse. Queda en el historial, sin mensualidades por cobrar.')}</p>
      <Campo titulo={tp('Motivo')} ancho><input name="motivo" required maxLength={300} /></Campo>
      {pie(tp('Anular registro'))}
    </form>}
    <Fallo>{error}</Fallo>
  </section>;
}

export default function Alquiler() {
  const { id } = useParams();
  const { hash } = useLocation();
  const { activo } = usePremium();
  const consulta = useConsulta(useCallback(() => consultarAlquiler(id), [id]));
  const listo = Boolean(consulta.datos);
  useEffect(() => { if (listo && hash) document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: 'center' }); }, [listo, hash]);
  if (!consulta.datos) return <EstadoCarga consulta={consulta} />;
  const { alquiler: a, mensualidades } = consulta.datos;
  const inventario = listarEquipamiento(a.inventario);
  const datos = [
    [tp('Fechas'), fecha(a.inicio) + ' – ' + fecha(a.fin)],
    a.fin !== a.fin_pactado && [tp('Fin acordado'), fecha(a.fin_pactado)],
    [tp('Alquiler al mes'), importe(a.importe, a.moneda)],
    [tp('Día de pago'), a.dia_pago],
    Number(a.garantia) > 0 && [tp('Garantía'), importe(a.garantia, a.moneda)],
    a.garantia_devuelta != null && Number(a.garantia) > 0 && [tp('Garantía devuelta'), importe(a.garantia_devuelta, a.moneda)],
    a.telefono && [tp('Teléfono'), a.telefono],
    a.correo && [tp('Correo'), a.correo],
    inventario.length > 0 && [tp('Equipamiento del anuncio'), inventario.join(', ')],
    a.condiciones && [tp('Acuerdos'), a.condiciones],
    a.motivo && [tp(a.estado === 'anulado' ? 'Motivo' : 'Cómo quedó el cuarto'), a.motivo],
  ].filter(Boolean);

  return <div className="premium-pila entra">
    <Link className="premium-enlace" to="/IMS/premium/alquileres">{tp('Todos los alquileres')}</Link>
    <section className="ims-superficie premium-caja">
      <div className="premium-fila">
        <div><h2><Link to={`/IMS/premium/inquilinos/${a.inquilino_id}`}>{a.inquilino}</Link></h2><p className="premium-suave">{a.cuarto} · {a.propiedad}</p></div>
        <EstadoPremium valor={a.estado} />
      </div>
      {a.choques.map((c) => <p key={c.reserva_id} className="premium-aviso">{c.inicio
        ? tp('Estas fechas coinciden con la reserva que aceptaste a {{nombre}}, desde el {{fecha}}. Revísala en Mensajes: aquí no se cambia.', { nombre: c.estudiante, fecha: fecha(c.inicio) })
        : tp('Este cuarto tiene una reserva aceptada de {{nombre}} sin fechas confirmadas. Revísala en Mensajes: aquí no se cambia.', { nombre: c.estudiante })}</p>)}
      <dl className="premium-datos">{datos.map(([titulo, valor]) => <div key={titulo}><dt>{titulo}</dt><dd>{valor}</dd></div>)}</dl>
    </section>
    {activo && !['cerrado', 'anulado'].includes(a.estado) && <Acciones key={a.fin} alquiler={a} actualizar={consulta.recargar} />}
    <Inventario alquiler={a} />
    <section className="ims-superficie premium-caja">
      <div className="premium-fila"><h2>{tp('Mensualidades')}</h2>{Number(a.vencido) > 0 && <span className="premium-aviso">{tp('{{importe}} vencidos', { importe: importe(a.vencido, a.moneda) })}</span>}</div>
      <ol className="premium-cuotas">{mensualidades.map((c) => <Mensualidad key={c.cuota_id} cuota={c} moneda={a.moneda} actualizar={consulta.recargar} abierta={hash === '#cuota-' + c.cuota_id} />)}</ol>
    </section>
  </div>;
}
