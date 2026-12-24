import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { leerCobro, guardarCobro } from '@/infrastructure/services/pago-directo.service';
import { FichaCobro } from './DestinoPago';

async function prepararQR(archivo, mensaje) {
  if (!['image/png','image/jpeg','image/webp'].includes(archivo.type) || archivo.size > 10 * 1024 ** 2) throw new Error(mensaje);
  const imagen = await createImageBitmap(archivo);
  const canvas = document.createElement('canvas');
  const escala = Math.min(1, 960 / Math.max(imagen.width, imagen.height));
  canvas.width = Math.max(1, Math.round(imagen.width * escala));
  canvas.height = Math.max(1, Math.round(imagen.height * escala));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height);
  imagen.close();
  const qr = canvas.toDataURL('image/png');
  if (qr.length > 800000) throw new Error(mensaje);
  return qr;
}

export default function MisCobros() {
  const { t } = useTranslation();
  const [datos, cambiar] = useState(null);
  const [ocupado, esperar] = useState(false);
  const [error, avisar] = useState('');
  const [guardado, confirmar] = useState(false);
  const texto = clave => t('cobro.' + clave);
  function editar(parcial) {
    cambiar(prev => ({ ...prev, ...parcial }));
    confirmar(false);
  }
  async function ejecutar(accion) {
    esperar(true);
    avisar('');
    confirmar(false);
    try { await accion(); } catch (e) { avisar(e.message); } finally { esperar(false); }
  }
  function guardar(e) {
    e.preventDefault();
    ejecutar(async () => {
      const { qr, banco, tipo, titular, cuenta, cci } = datos;
      const respuesta = await guardarCobro({ qr, ...(cuenta ? { banco, tipo, titular, cuenta, cci: cci || null } : {}) });
      cambiar(respuesta.cobro);
      confirmar(true);
    });
  }
  return <section className="my-4">
    <button type="button" className="rounded-xl border px-4 py-2 font-semibold" aria-expanded={!!datos}
      disabled={ocupado} onClick={() => ejecutar(async () => cambiar(datos ? null : (await leerCobro()).cobro))}>
      {texto('titulo')}
    </button>
    {error && <p role="alert">{error}</p>}
    {datos && <form onSubmit={guardar} className="mt-4 max-w-4xl space-y-4 rounded-2xl border border-stone-300 p-5">
      <p>{texto('visible')}</p>
      <fieldset disabled={ocupado} className="grid gap-6 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <label className="grid gap-2 font-semibold">{texto('qr')}
            <input className="w-full text-sm file:mr-2 file:rounded-lg file:bg-stone-200 file:p-2 file:text-stone-900" type="file" accept="image/jpeg,image/png,image/webp"
              onChange={e => {
                const archivo = e.target.files[0];
                e.target.value = '';
                if (archivo) ejecutar(async () => editar({ qr: await prepararQR(archivo, texto('imagen')), demo_qr: false }));
              }} />
          </label>
          <FichaCobro datos={datos} metodo="yape" />
          {datos.qr && <button type="button" className="underline" onClick={() => editar({ qr: null })}>{texto('quitarQR')}</button>}
        </div>
        <div className="min-w-0 space-y-2">
          <label className="grid gap-1">{texto('tipo')}
            <select className="rounded-lg border p-2" value={datos.tipo || ''} required={!!datos.cuenta}
              onChange={e => editar({ tipo: e.target.value })}>
              <option value="">—</option>
              {['ahorros','corriente'].map(tipo => <option key={tipo} value={tipo}>{texto(tipo)}</option>)}
            </select>
          </label>
          {['banco','titular','cuenta','cci'].map(campo => {
            const numero = ['cuenta','cci'].includes(campo);
            return <label key={campo} className="grid gap-1">{texto(campo)}
              <input className="min-w-0 rounded-lg border p-2" value={datos[campo] || ''} inputMode={numero ? 'numeric' : 'text'}
                required={campo !== 'cci' && !!(datos.banco || datos.titular || datos.cuenta || datos.cci || datos.tipo)}
                maxLength={campo === 'cci' ? 20 : numero ? 24 : 100}
                onChange={e => editar({ [campo]: numero ? e.target.value.replace(/\D/g,'') : e.target.value })} />
            </label>;
          })}
          {datos.tipo && <FichaCobro datos={datos} metodo="transferencia" />}
          <button type="button" className="underline" onClick={() => editar({ banco:null, titular:null, cuenta:null, tipo:null, cci:null })}>{texto('quitarBanco')}</button>
        </div>
      </fieldset>
      <button disabled={ocupado} className="rounded-xl bg-stone-900 px-5 py-3 text-white">{texto('guardar')}</button>
      {guardado && <p role="status">{texto('guardado')}</p>}
    </form>}
  </section>;
}
