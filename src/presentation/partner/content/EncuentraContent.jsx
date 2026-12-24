import { Link, useSearchParams } from 'react-router-dom';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Skeleton, SkeletonArea } from '@/presentation/components/common/skeleton';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { ofertasEnviadas, solicitudesCompatibles } from '@/infrastructure/services/encuentra.service';
import { diaCompleto, distancia, importe, nombreDeTipo } from '@/shared/busqueda';
import { haceCuanto } from '@/shared/fechas';
import { fotoPublica } from '@/shared/fotos';
import PropertyHeader from '../components/PropertyHeader';
import '../components/encuentra/encuentra.css';

const POR_PAGINA = 10;

const MOTIVOS = {
  reservado: 'Cuarto reservado',
  desactivado: 'Cuarto desactivado',
  sin_verificar: 'Propiedad sin verificar',
  eliminado: 'Cuarto eliminado',
};

const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// carga, fallo y lista vacia se dicen igual en las dos vistas
function Lista({ consulta, clave, cargando, fallo, vacio, children }) {
  const { datos, error, paginacion, irAPagina, recargar } = consulta;
  const filas = datos?.[clave] || [];

  if (error) {
    return (
      <div role="alert" className="ims-verifica-vacio">
        <p>{fallo}</p>
        <button type="button" className="underline" onClick={recargar}>Volver a intentar</button>
      </div>
    );
  }
  if (!datos) {
    return <SkeletonArea label={cargando}><Skeleton className="m-5 h-16" /><Skeleton className="m-5 h-16" /></SkeletonArea>;
  }
  if (!filas.length) return <div className="ims-verifica-vacio">{vacio}</div>;
  return (
    <>
      <ul className="ims-busquedas">{filas.map(children)}</ul>
      <Paginator paginacion={paginacion} onPageChange={irAPagina} />
    </>
  );
}

function Compatibles() {
  const consulta = usePaginado(solicitudesCompatibles, { porPagina: POR_PAGINA });
  return (
    <Lista
      consulta={consulta}
      clave="solicitudes"
      cargando="Cargando solicitudes"
      fallo="No se pudieron cargar las solicitudes."
      vacio={(
        <>
          <p>Ninguna solicitud abierta encaja con tus cuartos por ahora.</p>
          <p>Aquí salen las que coinciden en tipo, precio, moneda y distancia con un cuarto tuyo publicado y disponible.</p>
          <Link className="underline" to="/IMS/room">Revisar mis cuartos</Link>
        </>
      )}
    >
      {(s) => (
        <li key={s.solicitud_id}>
          <Link to={`/IMS/encuentra/${s.solicitud_id}`}>
            <span className="ims-busqueda-texto">
              <strong>{nombreDeTipo(s.tipo_cuarto)} cerca de {s.sede} ({s.sigla})</strong>
              <span>
                Hasta {importe(s.presupuesto, s.moneda)} · a {distancia(s.radio_metros)} como máximo · mudanza el {diaCompleto(s.fecha_mudanza, 'es-PE')}
              </span>
            </span>
            <span className="ims-busqueda-estado">
              <span>{cuantos(s.cuartos, 'cuarto tuyo encaja', 'cuartos tuyos encajan')}</span>
              {s.fecha_creacion && <time dateTime={s.fecha_creacion}>Publicada {haceCuanto(s.fecha_creacion)}</time>}
              {s.ofrecidos > 0 && (
                <span className="ims-estado ims-estado-si">{cuantos(s.ofrecidos, 'oferta enviada', 'ofertas enviadas')}</span>
              )}
            </span>
          </Link>
        </li>
      )}
    </Lista>
  );
}

function Enviadas() {
  const consulta = usePaginado(ofertasEnviadas, { porPagina: POR_PAGINA });
  return (
    <Lista
      consulta={consulta}
      clave="ofertas"
      cargando="Cargando ofertas"
      fallo="No se pudieron cargar tus ofertas."
      vacio={<p>Todavía no has ofrecido ningún cuarto.</p>}
    >
      {(o) => (
        <li key={o.oferta_id} className="ims-busqueda-oferta">
          <img src={fotoPublica(o.foto, o.cuarto_id)} alt="" loading="lazy" />
          <span className="ims-busqueda-texto">
            <strong>{o.cuarto_nombre}</strong>
            <span>
              Ofrecido a {importe(o.precio, o.moneda)} / {o.periodo} · a {distancia(o.metros)} de {o.sede} ({o.sigla})
            </span>
            {o.precio_cambio && <span>Ahora lo publicas a {importe(o.publicado.precio, o.publicado.moneda)} / {o.publicado.periodo}</span>}
            {o.mensaje && <q>{o.mensaje}</q>}
          </span>
          <span className="ims-busqueda-estado">
            <span className={`ims-estado ${o.disponible ? 'ims-estado-si' : 'ims-estado-no'}`}>
              {o.disponible ? 'Cuarto disponible' : MOTIVOS[o.motivo] || 'No disponible'}
            </span>
            <span>{o.solicitud_estado === 'Abierta' ? 'Solicitud abierta' : 'Solicitud cerrada'}</span>
            {o.fecha_oferta && <time dateTime={o.fecha_oferta}>Enviada {haceCuanto(o.fecha_oferta)}</time>}
          </span>
        </li>
      )}
    </Lista>
  );
}

const VISTAS = [['', 'Solicitudes compatibles'], ['enviadas', 'Ofertas enviadas']];

export default function EncuentraContent() {
  const [parametros, cambiar] = useSearchParams();
  const vista = parametros.get('ver') === 'enviadas' ? 'enviadas' : '';

  return (
    <main>
      <PropertyHeader
        title="Solicitudes compatibles"
        descripcion="Estudiantes que buscan un cuarto como los tuyos. Ofrecer uno no lo reserva ni cambia su precio."
      />
      <div className="ims-catalogo">
        <div className="ims-busqueda-vistas" role="group" aria-label="Qué ver">
          {VISTAS.map(([valor, texto]) => (
            <button key={texto} type="button" aria-pressed={vista === valor}
              onClick={() => cambiar(valor ? { ver: valor } : {}, { replace: true })}>
              {texto}
            </button>
          ))}
        </div>
        <section className="ims-superficie" aria-label={VISTAS.find(([valor]) => valor === vista)[1]}>
          {vista ? <Enviadas /> : <Compatibles />}
        </section>
      </div>
    </main>
  );
}
