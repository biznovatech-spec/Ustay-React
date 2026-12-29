import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { huellaDe, sinConfirmar } from '@/shared/huella';
import { acceso, campo } from './comun';
import { cuantos, tp } from '@/i18n/panel';

const TEXTOS = [
  { tipo: 'terminos', clase: 'terminos', ruta: '/legal/terms', titulo: 'Términos y condiciones' },
  { tipo: 'privacidad', clase: 'informativo', ruta: '/legal/privacy', titulo: 'Política de privacidad' },
];

// se publica el texto que la web muestra hoy; con datos por confirmar no se puede
export default function PublicarTexto({ paginas, documentos, alPublicar }) {
  const [tipo, elegir] = useState(TEXTOS[0].tipo);
  const [estado, setEstado] = useState({});
  const texto = TEXTOS.find(t => t.tipo === tipo);
  const faltan = sinConfirmar(paginas[texto.ruta]);
  async function publicar(e) {
    e.preventDefault();
    if (estado.ocupado) return;
    const formulario = e.currentTarget;
    const version = new FormData(formulario).get('version').trim();
    setEstado({ ocupado: true });
    try {
      const huella = await huellaDe(paginas[texto.ruta]);
      // si un intento anterior la dejo creada sin publicar, se retoma
      const creada = documentos.find(d => d.tipo === tipo && d.version === version && d.huella === huella && !d.vigente_desde);
      const { documento } = creada ? { documento: creada } : await api.post('/legal/documentos', { ...texto, version, huella }, acceso);
      await api.put('/legal/documentos/' + documento.documento_id + '/publicar', {}, acceso);
      formulario.reset();
      setEstado({});
      alPublicar(tp('{{texto}} {{version}} ya está vigente.', { texto: tp(texto.titulo), version }));
    } catch (error) { setEstado({ error: error.message }); }
  }
  return <form onSubmit={publicar} className="ims-superficie grid justify-items-start gap-4 p-6" aria-label={tp('Publicar un texto')}>
    <h2 className="text-lg font-semibold">{tp('Publicar un texto')}</h2>
    <label className="grid gap-1 text-sm font-semibold">{tp('Texto')}<select className={campo} value={tipo} onChange={e => { elegir(e.target.value); setEstado({}); }}>
      {TEXTOS.map(t => <option key={t.tipo} value={t.tipo}>{tp(t.titulo)}</option>)}
    </select></label>
    {faltan.length ? <p>{tp('Todavía no se puede publicar: a')} <Link className="underline" to={texto.ruta}>{tp('este texto')}</Link> {cuantos(faltan.length, 'le falta un dato', 'le faltan {{n}} datos')}. {tp('En su página salen como «Pendiente de confirmar».')}</p> : <>
      <p>{tp('Se publicará tal como se ve en')} <Link className="underline" to={texto.ruta}>{tp('su página')}</Link>.
        {texto.clase === 'terminos' && <> {tp('A quienes ya tienen cuenta se les pedirá aceptarlo.')}</>} {tp('Publicar no se puede deshacer; para corregirlo se publica otra versión.')}</p>
      <label className="grid gap-1 text-sm font-semibold">{tp('Versión')}<input className={campo} name="version" maxLength={20} placeholder="1.0" required /></label>
      <label className="flex items-start gap-2 text-sm"><input className="mt-1" type="checkbox" name="aprobado" required />{tp('Este texto ya pasó la revisión legal.')}</label>
      <Button type="submit" disabled={estado.ocupado}>{tp('Publicar')}</Button>
    </>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
  </form>;
}
