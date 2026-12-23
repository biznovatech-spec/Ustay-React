import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '@/infrastructure/http';
import { API_URL } from '@/infrastructure/config/api.config';

const estilo = 'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal focus:outline-primary';
function Campo({ nombre, label, tipo = 'text', opciones, opcional, valor }) {
  const props = { name: nombre, required: !opcional, className: estilo };
  return <label className={'block text-sm font-semibold ' + (tipo === 'area' ? 'sm:col-span-2' : '')}>
    {label}{opcional && ' (opcional)'}
    {opciones ? <SelectUI aria-label={label} name={nombre} defaultValue={valor || ''}><option value="">Selecciona</option>{opciones.map(v => <option key={v}>{v}</option>)}</SelectUI>
      : tipo === 'area' ? <textarea {...props} rows={4} maxLength={3000} />
      : <input {...props} type={tipo} maxLength={180} min={tipo === 'number' ? 0 : undefined} step={tipo === 'number' ? '0.01' : undefined} />}
  </label>;
}

function descargarConstancia(contenido, numero) {
  const archivo = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = numero + '.txt';
  document.body.append(enlace);
  try {
    enlace.click();
  } finally {
    enlace.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export default function Formulario({ libro = false }) {
  const [params] = useSearchParams();
  const [error, avisar] = useState('');
  const [enviando, bloquear] = useState(false);
  const [recibo, confirmar] = useState(null);
  const intento = useRef(null);
  async function enviar(e) {
    e.preventDefault();
    if (enviando) return;
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    const pendiente = [...e.currentTarget.querySelectorAll('.va-select + input')].find(input => !input.value);
    if (pendiente) {
      const boton = pendiente.previousElementSibling.querySelector('button');
      avisar('Selecciona una opción en ' + boton.getAttribute('aria-label') + '.');
      boton.focus();
      return;
    }
    bloquear(true);
    avisar('');
    try {
      if (!libro && !['localhost','127.0.0.1'].includes(new URL(API_URL, location.origin).hostname)) throw new Error('Esta prueba requiere la API local.');
      const contenido = JSON.stringify(datos);
      if (libro && intento.current?.contenido !== contenido) {
        intento.current = { contenido, solicitud: crypto.randomUUID() };
      }
      const r = libro
        ? await api.post('/reclamaciones', { ...datos, solicitud: intento.current.solicitud })
        : await api.post('/modelo-c/consultas', datos);
      if (!r.numero || !r.fecha) throw new Error('No se pudo confirmar el registro.');
      confirmar({ ...r, datos });
    } catch (e) {
      avisar(e.message);
    } finally {
      bloquear(false);
    }
  }
  if (recibo) {
    const copia = [libro ? 'Viveaca · Constancia de recepción' : 'Viveaca · Prueba local sin validez oficial', recibo.numero, recibo.fecha,
      ...Object.entries(recibo.datos).map(([k,v]) => k + ' · ' + v)].join('\n');
    return <div role="status" className="space-y-3 rounded-xl bg-emerald-50 p-4">
      <h3 className="font-bold">{libro ? 'Reclamación registrada' : 'Registro de prueba guardado'} · {recibo.numero}</h3>
      <p>{new Date(recibo.fecha).toLocaleString('es-PE')}{!libro && ' · Sin envío externo.'}</p>
      <button type="button" className="mr-5 underline" onClick={() => descargarConstancia(copia, recibo.numero)}>
        Descargar constancia
      </button>
      <button className="underline" onClick={() => window.print()}>Imprimir</button>
      <pre className="hidden whitespace-pre-wrap print:block">{copia}</pre>
    </div>;
  }
  return <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
    <p className="rounded-lg bg-orange-50 p-3 text-sm text-orange-900 sm:col-span-2">{libro ? 'Al registrar tu reclamación podrás descargar o imprimir la constancia de recepción.' : 'Prueba local sin validez oficial. Usa solo datos ficticios.'}</p>
    <Campo nombre="nombre" label="Nombre y apellidos" />
    <Campo nombre="correo" label="Correo electrónico" tipo="email" />
    {libro ? <>
      <Campo nombre="domicilio" label="Domicilio" />
      <Campo nombre="telefono" label="Teléfono" tipo="tel" />
      <Campo nombre="documento" label="Tipo de documento" opciones={['DNI','CE','Pasaporte','Otro']} />
      <Campo nombre="numero" label="Número de documento" />
      <Campo nombre="representante" label="Representante y contacto" opcional />
      <Campo nombre="bien" label="Objeto" opciones={['Bien','Servicio']} />
      <Campo nombre="monto" label="Monto reclamado en soles" tipo="number" opcional />
      <Campo nombre="categoria" label="Tipo" opciones={['Reclamo','Queja']} />
    </> : <Campo nombre="categoria" label="Categoría" opciones={['Estudiante','Partner','Publicación','Usuario','Pago','Privacidad','Seguridad','Otro']} valor={params.get('tema')} />}
    <Campo nombre="referencia" label="Referencia de operación" opcional />
    <Campo nombre="asunto" label={libro ? 'Descripción del bien o servicio' : 'Asunto'} />
    <Campo nombre="mensaje" label={libro ? 'Detalle de lo sucedido' : 'Mensaje'} tipo="area" />
    {libro && <Campo nombre="pedido" label="Solución solicitada" tipo="area" />}
    <a href="/legal/privacy" target="_blank" rel="noreferrer" className="self-center text-sm underline">Política de privacidad</a>
    <button disabled={enviando} className="rounded-lg bg-secondary px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{enviando ? 'Guardando…' : libro ? 'Registrar reclamación' : 'Guardar prueba local'}</button>
    {error && <p role="alert" className="text-red-700 sm:col-span-2">{error}</p>}
  </form>;
}
