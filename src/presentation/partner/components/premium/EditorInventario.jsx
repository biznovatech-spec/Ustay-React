import { useRef, useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import { Button } from '@/presentation/components/common/Button';
import { useClaveOperacion } from '@/presentation/hooks/useClaveOperacion';
import { confirmarInventario, guardarInventario, quitarFotoInventario, subirFotoInventario } from '@/infrastructure/services/premium.service';
import { diaDePeru } from '@/shared/fechas';
import { Fotos, Subidas } from './FotosInventario';
import { Articulos } from './ArticulosInventario';
import { Campo, ESTADOS_ARTICULO, Fallo, Opciones } from './piezas';
import { revisarFoto, useEnvio } from './contexto';
import { MAX_ARTICULOS, articuloDe, condicion, envioDe, filaDe, filaNueva } from './comparacion';
import { tp } from '@/i18n/panel';

const PARTES = [['bueno', 'En buen estado'], ['desgaste', 'Con desgaste'], ['danado', 'Con daño']];

function Fila({ fila: f, entrega, cambiar, quitar, children }) {
  const nombre = f.nombre || tp('artículo sin nombre');
  const poner = (clave) => (e) => cambiar({ [clave]: e.target.value });
  const vuelto = f.repartida && articuloDe(f);
  return <li className="premium-articulo">
    {f.entregado ? <div className="premium-ancho">
      <h4>{f.nombre}</h4>
      <p className="premium-suave">{tp('Entregaste: {{condicion}}', { condicion: condicion(f.entregado) })}{f.entregado.nota && ' · ' + f.entregado.nota}</p>
      <Fotos ids={f.entregado.fotos} articulo={f.nombre} />
    </div> : <Campo titulo={tp('Artículo')}><input required maxLength={80} value={f.nombre} onChange={poner('nombre')} placeholder={tp('Por ejemplo, silla')} /></Campo>}
    {f.repartida ? <fieldset className="premium-partes">
      <legend>{tp('Cuántas volvieron')}</legend>
      {PARTES.map(([clave, texto]) => <Campo key={clave} titulo={tp(texto)}><input type="number" inputMode="numeric" min={0} max={f.entregado?.cantidad ?? 999} required value={f[clave]} onChange={poner(clave)} /></Campo>)}
      {f.entregado && <p className="premium-ancho" role="status">{tp('Devuelto {{n}} de {{total}}', { n: vuelto.cantidad, total: f.entregado.cantidad })}
        {vuelto.falta > 0 && <b> · {tp('Falta {{n}}', { n: vuelto.falta })}</b>}
        {vuelto.cantidad > f.entregado.cantidad && <b className="premium-error"> · {tp('Si volvieron más, anótalas como artículo adicional.')}</b>}</p>}
    </fieldset> : <>
      {!f.entregado && <Campo titulo={tp('Cantidad')}><input type="number" inputMode="numeric" min={1} max={999} required value={f.cantidad} onChange={poner('cantidad')} /></Campo>}
      <Campo titulo={f.entregado ? tp('Cómo volvió') : tp('Estado')}><select value={f.estado} onChange={poner('estado')}>
        <Opciones valores={ESTADOS_ARTICULO} />{f.entregado && <option value="">{tp('No volvió')}</option>}</select></Campo>
    </>}
    <Campo titulo={tp('Observaciones (opcional)')}><input maxLength={300} value={f.nota} onChange={poner('nota')} /></Campo>
    <div className="premium-ancho premium-articulo-pie">
      {children}
      {!f.entregado && <button type="button" className="premium-enlace" aria-label={tp('Quitar {{nombre}}', { nombre })} onClick={quitar}>{entrega ? tp('Quitar artículo') : tp('Quitar adicional')}</button>}
    </div>
  </li>;
}

export default function EditorInventario({ alquiler, tipo, borrador, desde, alSalir, alConfirmar }) {
  const entrega = tipo === 'entrega';
  const [filas, escribir] = useState(() => borrador.articulos.map(filaDe));
  const [fecha, fechar] = useState(borrador.fecha);
  const [pendientes, dejar] = useState([]);
  const [resumen, resumir] = useState(false);
  const { ocupado, error, enviar } = useEnvio();
  const conClave = useClaveOperacion(), claveConfirmar = useClaveOperacion();
  const forma = useRef(null), cola = useRef(Promise.resolve());
  // lo que ya esta en el servidor: la revision del borrador y las filas que admiten fotos
  const guardado = useRef({ revision: borrador.revision, lineas: new Set(borrador.articulos.map((a) => a.linea)) });
  const subiendo = pendientes.some((p) => !p.fallo), sinSubir = pendientes.some((p) => p.fallo);
  const cambiar = (linea, cambio) => escribir((todas) => todas.map((f) => (f.linea === linea ? { ...f, ...(typeof cambio === 'function' ? cambio(f) : cambio) } : f)));
  const articulos = filas.map(articuloDe);

  const guardar = async () => {
    const { revision } = await guardarInventario(alquiler.alquiler_id, tipo, conClave({
      revision: guardado.current.revision, fecha, articulos: articulos.map((a) => envioDe(tipo, a)),
    }));
    guardado.current = { revision, lineas: new Set(filas.map((f) => f.linea)) };
  };
  const enviarFoto = async (p) => {
    try {
      revisarFoto(p.archivo);
      if (!guardado.current.lineas.has(p.linea)) await guardar();
      const { foto_id } = await subirFotoInventario(alquiler.alquiler_id, tipo, p.linea, p.clave, p.archivo);
      cambiar(p.linea, (f) => ({ fotos: f.fotos.includes(foto_id) ? f.fotos : [...f.fotos, foto_id] }));
      dejar((todas) => todas.filter((x) => x.clave !== p.clave));
    } catch (e) {
      dejar((todas) => todas.map((x) => (x.clave === p.clave ? { ...p, fallo: e.message } : x)));
    }
  };
  // de una en una: una fila nueva guarda antes el borrador, y dos guardados a la vez chocarian
  const subirUna = (p) => {
    dejar((todas) => [...todas.filter((x) => x.clave !== p.clave), { ...p, fallo: '' }]);
    cola.current = cola.current.then(() => enviarFoto(p));
  };
  const subir = (linea) => (archivos) => archivos.forEach((archivo) => subirUna({ clave: crypto.randomUUID(), linea, archivo }));
  const soltar = (p) => dejar((todas) => todas.filter((x) => x.clave !== p.clave));
  const quitarFoto = (linea) => async (id) => {
    await quitarFotoInventario(id);
    cambiar(linea, (f) => ({ fotos: f.fotos.filter((x) => x !== id) }));
  };
  const revisar = (e) => { e.preventDefault(); enviar(async () => { await guardar(); resumir(true); }); };
  const salir = () => forma.current.reportValidity() && enviar(async () => { await guardar(); await alSalir(); });
  const confirmar = () => enviar(async () => {
    await confirmarInventario(alquiler.alquiler_id, tipo, claveConfirmar({ revision: guardado.current.revision }, borrador.inventario_id));
    await alConfirmar();
  });

  if (resumen) return <div className="premium-parte entra">
    <h4>{entrega ? tp('Revisa la entrega antes de confirmarla') : tp('Revisa la devolución antes de confirmarla')}</h4>
    <Articulos {...{ tipo, articulos }} />
    <p className="premium-suave">{tp('Se confirma a tu nombre y ya no se edita. Si después ves un error, haces una rectificación y esta versión se conserva.')}</p>
    <Fallo>{error}</Fallo>
    <div className="premium-botones"><Button busy={ocupado} onClick={confirmar}>{entrega ? tp('Confirmar entrega') : tp('Confirmar devolución')}</Button>
      <Button variant="ghost" disabled={ocupado} onClick={() => resumir(false)}>{tp('Seguir editando')}</Button></div>
  </div>;

  return <form ref={forma} className="premium-parte entra" onSubmit={revisar}>
    <Campo titulo={entrega ? tp('Día de la entrega') : tp('Día de la devolución')} ayuda={entrega ? tp('El día en que pasó. El de hoy también queda registrado.') : undefined}>
      <input type="date" required min={desde} max={diaDePeru(new Date())} value={fecha} onChange={(e) => fechar(e.target.value)} /></Campo>
    {!filas.length && <p className="premium-suave">{tp('Agrega lo que hay en el cuarto: muebles, llaves, electrodomésticos.')}</p>}
    <ol className="premium-articulos">{filas.map((f) => <Fila key={f.linea} fila={f} entrega={entrega} cambiar={(cambio) => cambiar(f.linea, cambio)}
      quitar={() => { escribir((todas) => todas.filter((x) => x.linea !== f.linea)); dejar((todas) => todas.filter((p) => p.linea !== f.linea)); }}>
      <Fotos ids={f.fotos} articulo={f.nombre || tp('artículo sin nombre')} quitar={quitarFoto(f.linea)} />
      <Subidas articulo={f.nombre || tp('artículo sin nombre')} cuantas={f.fotos.length} pendientes={pendientes.filter((p) => p.linea === f.linea)}
        subir={subir(f.linea)} reintentar={subirUna} soltar={soltar} />
    </Fila>)}</ol>
    {filas.length < MAX_ARTICULOS && <div><Button variant="outline" size="sm" onClick={() => escribir((todas) => [...todas, filaNueva()])}><FiPlus aria-hidden />{entrega ? tp('Agregar artículo') : tp('Agregar artículo adicional')}</Button></div>}
    <Fallo>{error || (sinSubir && tp('Reintenta o quita las fotos que no se subieron.'))}</Fallo>
    <div className="premium-botones"><Button type="submit" busy={ocupado} disabled={subiendo || sinSubir || !filas.length}>{tp('Revisar y confirmar')}</Button>
      <Button variant="outline" disabled={ocupado || subiendo} onClick={salir}>{tp('Guardar borrador')}</Button></div>
  </form>;
}
