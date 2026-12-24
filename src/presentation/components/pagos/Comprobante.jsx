import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cambiarPagoDirecto } from '@/infrastructure/services/pago-directo.service';
import { regionActiva } from '@/i18n';

async function prepararFoto(archivo) {
  if (!['image/jpeg','image/png','image/webp'].includes(archivo.type) || archivo.size > 10 * 1024 ** 2) return null;
  const original = await createImageBitmap(archivo);
  try {
    const canvas = document.createElement('canvas');
    for (const limite of [1800, 1400, 1024]) {
      const escala = Math.min(1, limite / Math.max(original.width, original.height));
      canvas.width = Math.max(1, Math.round(original.width * escala));
      canvas.height = Math.max(1, Math.round(original.height * escala));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(original, 0, 0, canvas.width, canvas.height);
      const jpeg = canvas.toDataURL('image/jpeg', 0.86);
      if (jpeg.length <= 850000) return jpeg;
    }
    return null;
  } finally {
    original.close();
  }
}

export function AdjuntarComprobante({ reservaId, alquiler, moneda, alEnviar, liquidar }) {
  const { t } = useTranslation();
  const [imagen, mostrar] = useState('');
  const [error, avisar] = useState('');
  const [ocupado, esperar] = useState(false);
  const [enviado, confirmar] = useState(false);
  async function elegir(archivo) {
    mostrar('');
    avisar('');
    if (!archivo) return;
    esperar(true);
    try {
      const foto = await prepararFoto(archivo);
      if (!foto) throw new Error();
      mostrar(foto);
    } catch {
      avisar(t('recibo.invalido'));
    } finally { esperar(false); }
  }
  async function enviar(e) {
    e.preventDefault();
    if (ocupado || !imagen) return;
    const datos = new FormData(e.currentTarget);
    esperar(true);
    avisar('');
    try {
      const recibo = { operacion: datos.get('operacion'), importe: datos.get('importe'), imagen };
      if (liquidar) await liquidar(recibo);
      else {
        const { pago } = await cambiarPagoDirecto(reservaId, { accion:'comprobante', ...recibo });
        alEnviar?.(pago);
      }
      confirmar(true);
    } catch (err) { avisar(err.message); } finally { esperar(false); }
  }
  if (enviado) return <p role="status">{t('recibo.pendiente')}</p>;
  return <form className="grid min-w-0 gap-3 rounded-xl border border-stone-300 p-3 text-sm" onSubmit={enviar}>
    <strong>{t('recibo.titulo')}</strong>
    <p>{t(liquidar ? 'mensual.ayuda' : 'recibo.ayuda')}</p>
    <label className="grid gap-1">{t('recibo.importe')} ({moneda})
      <input className="min-w-0 rounded-lg border p-2" type="number" name="importe" readOnly={!!liquidar} defaultValue={liquidar ? alquiler : undefined} min="0.01" max={alquiler} step=".01" required />
    </label>
    <label className="grid gap-1">{t('recibo.operacion')}
      <input className="min-w-0 rounded-lg border p-2" name="operacion" autoComplete="off" maxLength={48} required />
    </label>
    <label className="grid min-w-0 gap-1">{t('recibo.foto')}
      <input type="file" disabled={ocupado} className="w-full min-w-0 file:rounded-lg file:bg-stone-200 file:p-2 file:text-stone-900"
        accept="image/jpeg,image/png,image/webp" onChange={e => elegir(e.target.files[0])} />
    </label>
    {imagen && <img className="mx-auto max-h-56 max-w-full" src={imagen} alt={t('recibo.foto')} />}
    {error && <p role="alert">{error}</p>}
    <button className="rounded-xl bg-stone-900 px-4 py-3 text-white disabled:opacity-50" disabled={!imagen || ocupado}>{t('recibo.enviar')}</button>
  </form>;
}

export function RevisarComprobante({ pago, ocupado, aprobar, rechazar }) {
  const { t } = useTranslation();
  const c = pago.comprobante;
  const [ampliado, ampliar] = useState(false);
  if (!c) return <p>{t('recibo.falta')}</p>;
  const importe = new Intl.NumberFormat(regionActiva(), { style:'currency', currency:pago.moneda }).format(c.importe);
  return <section className="space-y-2 rounded-xl border p-3 text-sm">
    <strong>{t('recibo.' + c.estado)}</strong>
    <p>{importe} · {t('recibo.operacion')} {c.operacion}</p>
    {c.motivo && <p className="wrap-anywhere">{t('recibo.motivo')} · {c.motivo}</p>}
    <button type="button" className="underline" aria-expanded={ampliado} onClick={() => ampliar(!ampliado)}>
      {t(ampliado ? 'recibo.ocultar' : 'recibo.ver')}
    </button>
    {ampliado && <div className="max-h-96 overflow-auto">
      <img className="w-full" src={c.imagen} alt={t('recibo.foto')} />
    </div>}
    {pago.rol === 'partner' && pago.estado_reserva === 'Pendiente' && c.estado === 'pendiente' && <>
      <form className="grid gap-2" onSubmit={e => { e.preventDefault(); aprobar(c.id); }}>
        <label><input type="checkbox" required /> {t('recibo.verificado', { importe })}</label>
        <button className="chat-reserva-si" disabled={ocupado}>{t('recibo.aprobar')}</button>
      </form>
      <form className="grid gap-2" onSubmit={e => {
        e.preventDefault();
        rechazar({ id:c.id, motivo:new FormData(e.currentTarget).get('motivo') });
      }}>
        <label className="grid gap-1">{t('recibo.motivo')}
          <textarea name="motivo" className="w-full rounded-lg border p-2" required maxLength={300} />
        </label>
        <button className="chat-reserva-no" disabled={ocupado}>{t('recibo.rechazar')}</button>
      </form>
    </>}
  </section>;
}
