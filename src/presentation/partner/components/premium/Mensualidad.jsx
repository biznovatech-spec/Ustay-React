import { useEffect, useState } from 'react';
import { Button } from '@/presentation/components/common/Button';
import { fecha } from '@/presentation/components/supervision/comun';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { abonar, abrirComprobanteAbono, ajustarMensualidad, anularAbono, subirComprobanteAbono } from '@/infrastructure/services/premium.service';
import { MAX_FOTO, TIPOS_FOTO } from '@/infrastructure/services/documento.service';
import { importe } from '@/shared/busqueda';
import { diaDePeru } from '@/shared/fechas';
import ConfirmModal from '../ConfirmModal';
import { Campo, EstadoPremium, Fallo, MEDIOS, Opciones } from './piezas';
import { datosDe, useEnvio, usePremium } from './contexto';
import { tp } from '@/i18n/panel';

const revisarFoto = (foto) => {
  if (!TIPOS_FOTO.includes(foto.type) || foto.size > MAX_FOTO) throw new Error(tp('Sube una foto JPG, PNG o WebP de hasta 10 MB.'));
};

function Abono({ abono: a, moneda, actualizar }) {
  const { activo } = usePremium();
  const { ocupado, error, enviar } = useEnvio();
  const [foto, mostrar] = useState(null);
  const [anulando, preguntar] = useState(false);
  useEffect(() => () => { if (foto) URL.revokeObjectURL(foto); }, [foto]);

  return <li className={a.anulado_en ? 'premium-anulado' : undefined}>
    <div className="premium-fila">
      <span>{fecha(a.fecha)} · {tp(MEDIOS[a.medio])}{a.nota && ' · ' + a.nota}{a.anulado_en && ' · ' + tp('Anulado')}</span>
      <b>{importe(a.importe, moneda)}</b>
    </div>
    <div className="premium-atajos">
      {a.comprobante && <button type="button" disabled={ocupado} onClick={() => foto ? mostrar(null) : enviar(async () => mostrar(URL.createObjectURL(await abrirComprobanteAbono(a.abono_id))))}>
        {foto ? tp('Ocultar comprobante') : tp('Ver comprobante')}</button>}
      {activo && !a.anulado_en && !a.comprobante && <label>{tp('Adjuntar comprobante')}
        <input className="sr-only" type="file" accept={TIPOS_FOTO.join(',')} disabled={ocupado} onChange={(e) => {
          const archivo = e.target.files[0];
          e.target.value = '';
          if (archivo) enviar(async () => { revisarFoto(archivo); await subirComprobanteAbono(a.abono_id, archivo); await actualizar(); });
        }} /></label>}
      {activo && !a.anulado_en && <button type="button" disabled={ocupado} onClick={() => preguntar(true)}>{tp('Anular pago')}</button>}
    </div>
    {foto && <img className="premium-foto" src={foto} alt={tp('Comprobante del pago del {{fecha}}', { fecha: fecha(a.fecha) })} />}
    <Fallo>{error}</Fallo>
    <ConfirmModal visible={anulando} onClose={() => preguntar(false)} title={tp('¿Anular este pago?')} confirmLabel={tp('Anular pago')}
      message={tp('{{importe}} volverán a figurar como pendientes. El pago queda en el historial como anulado.', { importe: importe(a.importe, moneda) })}
      onConfirm={() => { preguntar(false); enviar(async () => { await anularAbono(a.abono_id); await actualizar(); }); }} />
  </li>;
}

export default function Mensualidad({ cuota: c, moneda, actualizar, abierta }) {
  const { activo } = usePremium();
  const { ocupado, error, enviar } = useEnvio();
  const conClave = useClaveOperacion();
  const [forma, abrir] = useState(null);
  const [aviso, avisar] = useState('');
  const cambia = activo && c.estado !== 'anulada';

  const pagar = (e) => {
    const { foto, ...datos } = datosDe(e);
    enviar(async () => {
      if (foto?.size) revisarFoto(foto);
      const { abono_id } = await abonar(c.cuota_id, conClave(datos, c.abonos.length));
      // el pago ya quedo anotado: si falla la foto se dice y se puede adjuntar despues
      const fallo = foto?.size ? await subirComprobanteAbono(abono_id, foto).then(() => '', (error) => error.message) : '';
      avisar(fallo ? tp('El pago se guardó, pero la foto no. Adjúntala desde el pago.') : tp('Pago anotado.'));
      abrir(null);
      await actualizar();
    });
  };

  return <li id={'cuota-' + c.cuota_id} className={'premium-cuota' + (abierta ? ' premium-cuota-elegida' : '')}>
    <div className="premium-cuota-datos">
      <span><strong>{tp('Vence el {{fecha}}', { fecha: fecha(c.vence) })}</strong><small>{fecha(c.desde)} – {fecha(c.hasta)}</small></span>
      <span className="premium-cuota-monto"><b>{importe(c.importe, moneda)}</b>
        {Number(c.abonado) > 0 && Number(c.saldo) > 0 && <small>{tp('Falta {{importe}}', { importe: importe(c.saldo, moneda) })}</small>}</span>
      <EstadoPremium valor={c.estado} />
      {cambia && Number(c.saldo) > 0 && <Button size="sm" variant="outline" aria-expanded={forma === 'pago'} onClick={() => abrir(forma === 'pago' ? null : 'pago')}>{tp('Anotar pago')}</Button>}
    </div>
    {c.abonos.length > 0 && <ul className="premium-abonos">{c.abonos.map((a) => <Abono key={a.abono_id} {...{ abono: a, moneda, actualizar }} />)}</ul>}
    {aviso && <p role="status" className="premium-ok">{aviso}</p>}
    {forma === 'pago' && <form className="premium-campos" onSubmit={pagar}>
      <Campo titulo={tp('Cuánto te pagó')}><input name="importe" inputMode="decimal" required pattern="\d{1,8}(\.\d{1,2})?" title={tp('Un número con hasta dos decimales')} defaultValue={c.saldo} /></Campo>
      <Campo titulo={tp('Cuándo')}><input name="fecha" type="date" required max={diaDePeru(new Date())} defaultValue={diaDePeru(new Date())} /></Campo>
      <Campo titulo={tp('Cómo')}><select name="medio"><Opciones valores={MEDIOS} /></select></Campo>
      <Campo titulo={tp('Nota (opcional)')}><input name="nota" maxLength={200} /></Campo>
      <Campo titulo={tp('Foto del comprobante (opcional)')} ayuda={tp('Solo la ves tú.')} ancho><input name="foto" type="file" accept={TIPOS_FOTO.join(',')} /></Campo>
      <div className="premium-botones premium-ancho"><Button type="submit" busy={ocupado}>{tp('Guardar pago')}</Button><Button variant="ghost" onClick={() => abrir(null)}>{tp('Volver')}</Button></div>
    </form>}
    {forma === 'ajuste' && <form className="premium-campos" onSubmit={(e) => {
      const { importe: nuevo } = datosDe(e);
      enviar(async () => { await ajustarMensualidad(c.cuota_id, nuevo); abrir(null); avisar(tp('Importe cambiado.')); await actualizar(); });
    }}>
      <Campo titulo={tp('Nuevo importe de esta mensualidad')} ayuda={tp('Para un descuento o un recargo de este mes. Las demás no cambian.')}><input name="importe" inputMode="decimal" required pattern="\d{1,8}(\.\d{1,2})?" title={tp('Un número con hasta dos decimales')} defaultValue={c.importe} /></Campo>
      <div className="premium-botones premium-ancho"><Button type="submit" busy={ocupado}>{tp('Cambiar importe')}</Button><Button variant="ghost" onClick={() => abrir(null)}>{tp('Volver')}</Button></div>
    </form>}
    {forma === 'pago' && <div className="premium-atajos"><button type="button" onClick={() => abrir('ajuste')}>{tp('Cambiar el importe de este mes')}</button></div>}
    <Fallo>{error}</Fallo>
  </li>;
}
