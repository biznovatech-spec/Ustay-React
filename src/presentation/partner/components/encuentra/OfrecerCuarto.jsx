import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Skeleton, SkeletonArea } from '@/presentation/components/common/skeleton';
import { Button } from '@/presentation/components/common/Button';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { useHecho } from '@/presentation/hooks/useHecho';
import { ofrecerCuarto, solicitudCompatible } from '@/infrastructure/services/encuentra.service';
import { LARGO_TEXTO, diaCompleto, distancia, importe, nombreDeTipo } from '@/shared/busqueda';
import { fotoPublica } from '@/shared/fotos';
import PropertyHeader from '../PropertyHeader';
import './encuentra.css';
import { regionActiva } from '@/i18n';
import { tp } from '@/i18n/panel';

function Formulario({ solicitud, cuartos, alOfrecer }) {
  const [elegido, elegir] = useState('');
  const [mensaje, escribir] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [hecho, celebrar] = useHecho();
  const quedan = cuartos.some((c) => !c.oferta_id);

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    if (!elegido) return setError(tp('Elige el cuarto que quieres ofrecer.'));
    setEnviando(true);
    setError('');
    try {
      await ofrecerCuarto(solicitud.solicitud_id, { cuarto_id: Number(elegido), mensaje: mensaje.trim() || undefined });
      const { nombre } = cuartos.find((c) => String(c.cuarto_id) === elegido);
      elegir('');
      escribir('');
      celebrar();
      await alOfrecer(nombre);
    } catch (fallo) {
      setError(fallo.message || tp('No se pudo enviar la oferta.'));
    }
    setEnviando(false);
  }

  return (
    <form className="ims-superficie ims-ofrecer" onSubmit={enviar}>
      <fieldset>
        <legend>{tp('Tus cuartos que encajan')}</legend>
        <ul>
          {cuartos.map((c) => (
            <li key={c.cuarto_id}>
              <label data-ofrecido={Boolean(c.oferta_id)}>
                <input type="radio" name="cuarto" value={c.cuarto_id} checked={elegido === String(c.cuarto_id)}
                  disabled={Boolean(c.oferta_id) || enviando} onChange={(e) => { elegir(e.target.value); setError(''); }} />
                <img src={fotoPublica(c.foto, c.cuarto_id)} alt="" loading="lazy" />
                <span className="ims-busqueda-texto">
                  <strong>{c.nombre || tp('Cuarto {{n}}', { n: c.n_cuarto })}</strong>
                  <span>{tp('{{precio}} / {{periodo}} · a {{distancia}} de {{sede}}', { precio: importe(c.precio, c.moneda), periodo: tp(c.periodo), distancia: distancia(c.metros), sede: solicitud.sede })}</span>
                  <span>{c.direccion}</span>
                </span>
                {c.oferta_id && <span className="ims-estado ims-estado-si">{tp('Ya ofrecido')}</span>}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {quedan ? (
        <>
          <label className="ims-ofrecer-mensaje">
            {tp('Mensaje para el estudiante (opcional)')}
            <textarea rows={3} maxLength={LARGO_TEXTO} value={mensaje} onChange={(e) => escribir(e.target.value)}
              disabled={enviando} aria-describedby="ofrecer-ayuda" />
            <small id="ofrecer-ayuda">{tp('Hasta 500 caracteres. No escribas teléfonos, correos ni documentos: podrán conversar por el chat.')}</small>
          </label>
          {error && <p role="alert" className="ims-verifica-error">{error}</p>}
          <div className="ims-verifica-acciones">
            <Button type="submit" busy={enviando} hecho={hecho && tp('Oferta enviada')}>{enviando ? tp('Enviando…') : tp('Enviar oferta')}</Button>
          </div>
          <p className="ims-ofrecer-nota">
            {tp('El estudiante verá el precio publicado hoy. El cuarto sigue disponible para los demás hasta que aceptes una reserva.')}
          </p>
        </>
      ) : <p className="ims-ofrecer-nota">{tp('Ya ofreciste todos los cuartos que encajan con esta solicitud.')}</p>}
    </form>
  );
}

function Contenido({ id }) {
  const [enviada, setEnviada] = useState(null);
  const aviso = useRef(null);
  const { datos, error, recargar } = useConsulta(useCallback(() => solicitudCompatible(id), [id]));

  // el formulario queda mas abajo: la confirmacion se trae a la vista
  useEffect(() => { if (enviada) aviso.current?.focus(); }, [enviada]);

  // si ya no hay cuarto que ofrecer, el servidor deja de mostrarla: la oferta enviada se confirma igual
  const confirmada = enviada && (
    <p role="status" ref={aviso} tabIndex={-1} className="ims-ofrecer-hecho">
      {tp('Ofreciste «{{nombre}}».', { nombre: enviada.nombre })} <Link to="/IMS/encuentra?ver=enviadas">{tp('Ver ofertas enviadas')}</Link>
    </p>
  );

  if (error) {
    const fuera = [400, 404].includes(error.status);
    return (
      <div className="ims-catalogo">
        {confirmada}
        <div role="alert" className="ims-superficie ims-verifica-vacio">
          <p>{fuera ? tp('Esta solicitud ya no está disponible para tus cuartos.') : tp('No se pudo cargar la solicitud.')}</p>
          {!fuera && <button type="button" className="underline" onClick={recargar}>{tp('Volver a intentar')}</button>}
        </div>
      </div>
    );
  }
  if (!datos) {
    return <div className="ims-catalogo"><SkeletonArea label={tp('Cargando solicitud')}><Skeleton className="h-64" /></SkeletonArea></div>;
  }

  const { solicitud, cuartos } = datos;
  const pide = [
    [tp('Presupuesto máximo'), importe(solicitud.presupuesto, solicitud.moneda)],
    [tp('Distancia máxima'), tp('{{distancia}} en línea recta', { distancia: distancia(solicitud.radio_metros) })],
    [tp('Mudanza estimada'), diaCompleto(solicitud.fecha_mudanza, regionActiva())],
    [tp('Universidad'), solicitud.universidad],
  ];

  return (
    <>
      <PropertyHeader
        title={tp('{{tipo}} cerca de {{sede}}', { tipo: tp(nombreDeTipo(solicitud.tipo_cuarto)), sede: `${solicitud.sede} (${solicitud.sigla})` })}
        descripcion={tp('Elige uno de tus cuartos y envíale tu oferta.')}
      />
      <div className="ims-catalogo ims-ofrecer-pagina">
        {confirmada}
        <dl className="ims-superficie ims-ofrecer-datos">
          {pide.map(([dato, valor]) => <div key={dato}><dt>{dato}</dt><dd>{valor}</dd></div>)}
          {solicitud.nota && <div><dt>{tp('Nota del estudiante')}</dt><dd>{solicitud.nota}</dd></div>}
        </dl>
        <Formulario solicitud={solicitud} cuartos={cuartos}
          alOfrecer={async (nombre) => { setEnviada({ nombre }); await recargar(); }} />
      </div>
    </>
  );
}

export default function OfrecerCuarto() {
  const { id } = useParams();
  return (
    <main>
      <Link className="ims-ofrecer-volver" to="/IMS/encuentra"><FiArrowLeft aria-hidden />{tp('Solicitudes compatibles')}</Link>
      <Contenido key={id} id={id} />
    </main>
  );
}
