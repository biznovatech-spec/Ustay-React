import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/presentation/components/common/Button';
import EstadoCarga from '@/presentation/components/supervision/EstadoCarga';
import { dia, fecha } from '@/presentation/components/supervision/comun';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { abrirInventario, consultarInventario, descartarInventario } from '@/infrastructure/services/premium.service';
import { diaDePeru } from '@/shared/fechas';
import ConfirmModal from '../ConfirmModal';
import { Articulos } from './ArticulosInventario';
import EditorInventario from './EditorInventario';
import { Incidencia, Nueva } from './Incidencias';
import { Campo, EstadoPremium, Fallo } from './piezas';
import { datosDe, useEnvio, usePremium } from './contexto';
import { sugerencia } from './comparacion';
import { cuantos, tp } from '@/i18n/panel';

function Version({ version: v, entrega }) {
  const registro = diaDePeru(new Date(v.confirmado_en));
  return <p className="premium-suave">
    {entrega ? tp('Entregado el {{fecha}}', { fecha: fecha(v.fecha) }) : tp('Devuelto el {{fecha}}', { fecha: fecha(v.fecha) })}
    {' · ' + (registro === v.fecha ? tp('confirmado por {{nombre}}', { nombre: v.autor }) : tp('registrado el {{fecha}} por {{nombre}}', { fecha: dia(v.confirmado_en), nombre: v.autor }))}
    {' · ' + cuantos(v.articulos.length, '{{n}} artículo', '{{n}} artículos')}
    {v.motivo && <span className="premium-texto"><br />{tp('Rectificación: {{motivo}}', { motivo: v.motivo })}</span>}
  </p>;
}

function Parte({ alquiler, tipo, versiones, entregaVigente, hayDevolucion, reparaciones, actualizar, puede, aviso, avisar }) {
  const entrega = tipo === 'entrega';
  const borrador = versiones.find((v) => !v.confirmado_en), confirmadas = versiones.filter((v) => v.confirmado_en);
  const [forma, abrir] = useState(null); // editor | motivo
  const [elegida, elegir] = useState(null);
  // la lista de la entrega se pliega sola al empezar la devolucion, que ya la muestra comparada
  const vuelta = entrega && hayDevolucion ? 'con devolucion' : 'sola';
  const [desplegada, desplegar] = useState(entrega ? null : vuelta);
  const abierta = desplegada === vuelta;
  const [descartando, preguntar] = useState(false);
  const [reparando, reparar] = useState(null);
  const { ocupado, error, enviar } = useEnvio();
  const conClave = useClaveOperacion();
  const vigente = confirmadas[0], version = confirmadas.find((v) => v.inventario_id === elegida) ?? vigente;
  const falta = !entrega && !entregaVigente;

  const empezar = (motivo) => enviar(async () => {
    avisar('');
    await abrirInventario(alquiler.alquiler_id, tipo, conClave({ tipo, motivo }, versiones.length));
    await actualizar();
    abrir('editor');
  });
  const terminar = (texto) => async () => { await actualizar(); abrir(null); elegir(null); desplegar(vuelta); avisar(texto); };

  return <div className="premium-parte">
    <div className="premium-fila">
      <div><h3>{entrega ? tp('Entrega') : tp('Devolución')}</h3>{version && forma !== 'editor' && <Version version={version} entrega={entrega} />}</div>
      <span className="premium-estados">{(vigente || !borrador) && <EstadoPremium valor={vigente ? 'confirmada' : 'sin_registrar'} />}{borrador && <EstadoPremium valor="borrador" />}</span>
    </div>
    {falta && puede && <p className="premium-suave">{tp('Falta la entrega, que es la referencia para comparar. Si el alquiler ya empezó, regístrala con los datos que tengas y el día en que pasó.')}</p>}
    {aviso && <p role="status" className="premium-ok">{aviso}</p>}

    {forma === 'editor' && borrador ? <EditorInventario key={borrador.inventario_id} {...{ alquiler, tipo, borrador }} desde={entrega ? undefined : entregaVigente?.fecha}
      alSalir={terminar(tp('Borrador guardado. Puedes seguir cuando quieras.'))} alConfirmar={terminar(entrega ? tp('Entrega confirmada.')
        : ['cerrado', 'anulado'].includes(alquiler.estado) ? tp('Devolución confirmada.') : tp('Devolución confirmada. El alquiler sigue abierto: para terminarlo usa «Cerrar alquiler».'))} /> : <>
      <div className="premium-botones">
        {puede && !falta && !vigente && !borrador && <Button busy={ocupado} onClick={() => empezar(null)}>{entrega ? tp('Registrar entrega') : tp('Registrar devolución')}</Button>}
        {puede && borrador && <><Button onClick={() => { avisar(''); abrir('editor'); }}>{vigente ? tp('Continuar rectificación') : tp('Continuar')}</Button>
          <Button variant="ghost" onClick={() => preguntar(true)}>{tp('Descartar borrador')}</Button></>}
        {vigente && <Button variant="outline" aria-expanded={abierta} onClick={() => desplegar(abierta ? null : vuelta)}>{abierta ? tp('Ocultar artículos') : tp('Ver artículos')}</Button>}
        {puede && vigente && !borrador && <Button variant="ghost" aria-expanded={forma === 'motivo'} onClick={() => { avisar(''); abrir(forma === 'motivo' ? null : 'motivo'); }}>{tp('Rectificar')}</Button>}
      </div>
      {forma === 'motivo' && !borrador && <form className="premium-campos" onSubmit={(e) => empezar(datosDe(e).motivo)}>
        <Campo titulo={tp('Por qué la rectificas')} ayuda={tp('Empiezas con una copia. La versión de ahora se conserva con su fecha y su autor.')} ancho><input name="motivo" required maxLength={300} /></Campo>
        <div className="premium-botones premium-ancho"><Button type="submit" busy={ocupado}>{tp('Empezar rectificación')}</Button><Button variant="ghost" onClick={() => abrir(null)}>{tp('Volver')}</Button></div>
      </form>}
    </>}
    <Fallo>{error}</Fallo>

    {version && abierta && forma !== 'editor' && <>
      {confirmadas.length > 1 && <div className="premium-vistas" role="group" aria-label={entrega ? tp('Versiones de la entrega') : tp('Versiones de la devolución')}>{confirmadas.map((v) =>
        <button key={v.inventario_id} type="button" aria-pressed={v === version} onClick={() => elegir(v.inventario_id)}>{v === vigente ? tp('Versión {{n}}, la vigente', { n: v.version }) : tp('Versión {{n}}', { n: v.version })}</button>)}</div>}
      {version === vigente && version.desactualizada && <p className="premium-aviso">{tp('Se comparó con la versión {{n}} de la entrega, que después se rectificó. Rectifica la devolución para compararla con la nueva.', { n: version.entrega_version })}</p>}
      <Articulos {...{ tipo, articulos: version.articulos, reparaciones }} reparar={puede && !entrega && version === vigente ? (a, motivo) => reparar({ a, motivo }) : undefined} />
    </>}
    {reparando && <Nueva key={reparando.a.linea + reparando.motivo} desde={sugerencia(reparando.a, reparando.motivo, vigente, alquiler)} cerrar={() => reparar(null)}
      alGuardar={async () => { reparar(null); await actualizar(); avisar(tp('Reparación creada. También está en Reparaciones.')); }} />}
    {!entrega && reparaciones.length > 0 && <><h4>{tp('Reparaciones de esta devolución')}</h4>
      {reparaciones.map((n) => <Incidencia key={n.incidencia_id} incidencia={n} actualizar={actualizar} enAlquiler />)}</>}
    <ConfirmModal visible={descartando} onClose={() => preguntar(false)} title={tp('¿Descartar este borrador?')} confirmLabel={tp('Descartar')}
      message={tp('Se borra lo que anotaste en él, con sus fotos. Lo que ya confirmaste no cambia.')}
      onConfirm={() => { preguntar(false); enviar(async () => { await descartarInventario(alquiler.alquiler_id, tipo); await actualizar(); }); }} />
  </div>;
}

// que recibio el inquilino y como volvio. Es informacion: no cambia la garantia, los cobros ni el anuncio
export default function Inventario({ alquiler }) {
  const { activo } = usePremium();
  const { hash } = useLocation();
  const consulta = useConsulta(useCallback(() => consultarInventario(alquiler.alquiler_id), [alquiler.alquiler_id]));
  const listo = Boolean(consulta.datos);
  useEffect(() => { if (listo && hash.startsWith('#reparacion-')) document.getElementById(hash.slice(1))?.scrollIntoView?.({ block: 'center' }); }, [listo, hash]);
  const puede = activo && alquiler.estado !== 'anulado';
  const { entregas = [], devoluciones = [], reparaciones = [] } = consulta.datos ?? {};
  const [aviso, avisar] = useState({});
  const comunes = {
    alquiler, puede, entregaVigente: entregas.find((v) => v.confirmado_en), hayDevolucion: devoluciones.length > 0, actualizar: consulta.recargar,
  };
  const deParte = (tipo) => ({ tipo, aviso: aviso.tipo === tipo ? aviso.texto : '', avisar: (texto) => avisar({ tipo, texto }), ...comunes });

  return <section id="inventario" className="ims-superficie premium-caja">
    <div><h2>{tp('Inventario')}</h2><p className="premium-suave">{tp('Qué entregaste con el cuarto y cómo volvió. No cambia la garantía, las mensualidades ni tu anuncio.')}</p></div>
    {(consulta.error || !consulta.datos) && <EstadoCarga consulta={consulta} />}
    {consulta.datos && <>
      <Parte versiones={entregas} reparaciones={[]} {...deParte('entrega')} />
      <Parte versiones={devoluciones} reparaciones={reparaciones} {...deParte('devolucion')} />
    </>}
  </section>;
}
