import { useCallback, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/presentation/components/common/Button';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { crearAlquiler, listarInquilinos, listarOcupacion, reservasAceptadas, todos } from '@/infrastructure/services/premium.service';
import { diaDePeru } from '@/shared/fechas';
import { Campo, Fallo } from './piezas';
import { datosDe, useEnvio } from './contexto';
import { tp } from '@/i18n/panel';

// el ultimo dia de un alquiler de n meses
export const finDe = (inicio, meses) => {
  const [ano, mes, dia] = inicio.split('-').map(Number);
  const tope = new Date(Date.UTC(ano, mes - 1 + meses + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ano, mes - 1 + meses, Math.min(dia, tope)) - 86400000).toISOString().slice(0, 10);
};

export default function NuevoAlquiler() {
  const consultar = useCallback(async () => {
    const [cuartos, inquilinos, { reservas }] = await Promise.all([todos(listarOcupacion), todos(listarInquilinos), reservasAceptadas()]);
    return { cuartos, inquilinos, reservas };
  }, []);
  const consulta = useConsulta(consultar);
  const [reserva, traer] = useState(null);
  if (!consulta.datos) return <EstadoCarga consulta={consulta} />;
  const { cuartos, inquilinos, reservas } = consulta.datos;
  if (!cuartos.length) return <section className="ims-superficie premium-caja"><h2>{tp('Primero registra un cuarto')}</h2>
    <p>{tp('Un alquiler se anota sobre uno de tus cuartos.')}</p><Button to="/IMS/room">{tp('Ir a Cuartos')}</Button></section>;
  return <div className="premium-pila entra">
    {reservas.length > 0 && <section className="ims-superficie premium-caja">
      <Campo titulo={tp('¿Viene de una reserva que aceptaste?')} ayuda={tp('Copiamos su nombre, el cuarto y las fechas. La reserva no cambia.')}>
        <select value={reserva?.reserva_id ?? ''} onChange={(e) => traer(reservas.find((r) => r.reserva_id === Number(e.target.value)) ?? null)}>
          <option value="">{tp('No, lo anoto yo')}</option>
          {reservas.map((r) => <option key={r.reserva_id} value={r.reserva_id}>{r.estudiante} · {r.cuarto}</option>)}
        </select>
      </Campo>
    </section>}
    <Formulario key={reserva?.reserva_id ?? 'nuevo'} {...{ cuartos, inquilinos, reserva }} />
  </div>;
}

function Formulario({ cuartos, inquilinos, reserva }) {
  const [parametros] = useSearchParams();
  const navegar = useNavigate();
  const conClave = useClaveOperacion();
  const { ocupado, error, enviar } = useEnvio();
  const pedido = Number(parametros.get('inquilino')) || '';
  const [conocido, elegir] = useState(!reserva && inquilinos.some((i) => i.inquilino_id === pedido));
  const [inicio, empezar] = useState(reserva?.inicio ?? diaDePeru(new Date()));
  const [fin, terminar] = useState(reserva?.fin ?? finDe(inicio, 12));
  const elegido = reserva?.cuarto_id ?? (Number(parametros.get('cuarto')) || cuartos[0].cuarto_id);
  const [cuarto, cambiar] = useState(cuartos.find((c) => c.cuarto_id === elegido) ?? cuartos[0]);
  const [monto, cobrar] = useState(String(reserva?.importe ?? cuarto.precio));
  const [moneda, enMoneda] = useState(reserva?.moneda ?? cuarto.moneda);
  const [dia, pagar] = useState(String(Number(inicio.slice(8))));

  const guardar = (e) => {
    const { nombre, telefono, correo, inquilino_id, ...d } = datosDe(e);
    const datos = {
      ...d, cuarto_id: cuarto.cuarto_id, dia_pago: Number(d.dia_pago),
      ...(reserva && { reserva_id: reserva.reserva_id }),
      ...(conocido ? { inquilino_id: Number(inquilino_id) } : { inquilino: { nombre, telefono, correo } }),
    };
    enviar(async () => {
      const { alquiler_id } = await crearAlquiler(conClave(datos));
      navegar(`/IMS/premium/alquileres/${alquiler_id}`, { replace: true });
    });
  };

  return <form className="ims-superficie premium-form" onSubmit={guardar}>
    <fieldset><legend>{tp('Inquilino')}</legend>
      {inquilinos.length > 0 && !reserva && <div className="premium-vistas premium-ancho" role="group" aria-label={tp('Inquilino')}>
        <button type="button" aria-pressed={!conocido} onClick={() => elegir(false)}>{tp('Es nuevo')}</button>
        <button type="button" aria-pressed={conocido} onClick={() => elegir(true)}>{tp('Ya lo registré')}</button>
      </div>}
      {conocido ? <Campo titulo={tp('Inquilino registrado')} ancho><select name="inquilino_id" required defaultValue={pedido}>
        <option value="">{tp('Elige uno')}</option>{inquilinos.map((i) => <option key={i.inquilino_id} value={i.inquilino_id}>{i.nombre}</option>)}
      </select></Campo> : <>
        <Campo titulo={tp('Nombre')} ancho><input name="nombre" required maxLength={120} autoComplete="off" defaultValue={reserva?.estudiante} /></Campo>
        <Campo titulo={tp('Teléfono (opcional)')}><input name="telefono" type="tel" maxLength={30} autoComplete="off" /></Campo>
        <Campo titulo={tp('Correo (opcional)')}><input name="correo" type="email" maxLength={150} autoComplete="off" /></Campo>
      </>}
    </fieldset>
    <fieldset><legend>{tp('Cuarto y fechas')}</legend>
      <Campo titulo={tp('Cuarto')} ancho><select value={cuarto.cuarto_id} disabled={Boolean(reserva)} onChange={(e) => {
        const nuevo = cuartos.find((c) => c.cuarto_id === Number(e.target.value));
        cambiar(nuevo); cobrar(String(nuevo.precio)); enMoneda(nuevo.moneda);
      }}>{cuartos.map((c) => <option key={c.cuarto_id} value={c.cuarto_id}>{c.nombre} · {c.propiedad}{c.inquilino ? ' · ' + tp('ocupado') : ''}</option>)}</select></Campo>
      <Campo titulo={tp('Empieza')}><input name="inicio" type="date" required min="2000-01-01" max="2100-12-31" value={inicio} onChange={(e) => {
        empezar(e.target.value);
        if (e.target.value > '2000') { terminar(finDe(e.target.value, 12)); pagar(String(Number(e.target.value.slice(8)))); }
      }} /></Campo>
      <Campo titulo={tp('Termina')}><input name="fin" type="date" required min={inicio} max="2100-12-31" value={fin} onChange={(e) => terminar(e.target.value)} /></Campo>
      <div className="premium-atajos premium-ancho">{[6, 12, 24].map((n) => <button key={n} type="button" disabled={!inicio} onClick={() => terminar(finDe(inicio, n))}>{tp('{{n}} meses', { n })}</button>)}</div>
    </fieldset>
    <fieldset><legend>{tp('Condiciones')}</legend>
      <Campo titulo={tp('Alquiler al mes')}><input name="importe" inputMode="decimal" required pattern="\d{1,8}(\.\d{1,2})?" title={tp('Un número con hasta dos decimales')} value={monto} onChange={(e) => cobrar(e.target.value)} /></Campo>
      <Campo titulo={tp('Moneda')}><select name="moneda" value={moneda} onChange={(e) => enMoneda(e.target.value)}><option value="PEN">{tp('Soles')}</option><option value="USD">{tp('Dólares')}</option></select></Campo>
      <Campo titulo={tp('Día de pago')} ayuda={tp('Si el mes es más corto, vence su último día.')}><input name="dia_pago" type="number" required min={1} max={31} value={dia} onChange={(e) => pagar(e.target.value)} /></Campo>
      <Campo titulo={tp('Garantía (opcional)')}><input name="garantia" inputMode="decimal" pattern="\d{1,8}(\.\d{1,2})?" title={tp('Un número con hasta dos decimales')} defaultValue={reserva?.garantia ?? ''} /></Campo>
      <Campo titulo={tp('Acuerdos (opcional)')} ancho><textarea name="condiciones" rows={3} maxLength={1000} placeholder={tp('Por ejemplo, qué servicios incluye')} /></Campo>
    </fieldset>
    <p className="premium-suave">{tp('Crearemos una mensualidad por mes. Si el último queda incompleto, se cobran solo sus días.')}</p>
    <p className="premium-suave">{tp('Esto es un registro tuyo: no publica, reserva ni retira el cuarto del catálogo.')}</p>
    <Fallo>{error}</Fallo>
    <div className="premium-botones"><Button type="submit" busy={ocupado}>{tp('Guardar alquiler')}</Button><Button variant="ghost" to="/IMS/premium/alquileres">{tp('Volver')}</Button></div>
  </form>;
}
