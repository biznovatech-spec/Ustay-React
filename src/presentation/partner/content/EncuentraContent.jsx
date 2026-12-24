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
import { regionActiva } from '@/i18n';
import { cuantos, tp } from '@/i18n/panel';

const POR_PAGINA = 10;

const MOTIVOS = {
  reservado: 'Cuarto reservado',
  desactivado: 'Cuarto desactivado',
  sin_verificar: 'Propiedad sin verificar',
  eliminado: 'Cuarto eliminado',
};

// carga, fallo y lista vacia se dicen igual en las dos vistas
function Lista({ consulta, clave, cargando, fallo, vacio, children }) {
  const { datos, error, paginacion, irAPagina, recargar } = consulta;
  const filas = datos?.[clave] || [];

  if (error) {
    return (
      <div role="alert" className="ims-verifica-vacio">
        <p>{fallo}</p>
        <button type="button" className="underline" onClick={recargar}>{tp('Volver a intentar')}</button>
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
      cargando={tp('Cargando solicitudes')}
      fallo={tp('No se pudieron cargar las solicitudes.')}
      vacio={(
        <>
          <p>{tp('Ninguna solicitud abierta encaja con tus cuartos por ahora.')}</p>
          <p>{tp('Aquí salen las que coinciden en tipo, precio, moneda y distancia con un cuarto tuyo publicado y disponible.')}</p>
          <Link className="underline" to="/IMS/room">{tp('Revisar mis cuartos')}</Link>
        </>
      )}
    >
      {(s) => (
        <li key={s.solicitud_id}>
          <Link to={`/IMS/encuentra/${s.solicitud_id}`}>
            <span className="ims-busqueda-texto">
              <strong>{tp('{{tipo}} cerca de {{sede}}', { tipo: tp(nombreDeTipo(s.tipo_cuarto)), sede: `${s.sede} (${s.sigla})` })}</strong>
              <span>
                {tp('Hasta {{precio}} · a {{distancia}} como máximo · mudanza el {{fecha}}', {
                  precio: importe(s.presupuesto, s.moneda), distancia: distancia(s.radio_metros), fecha: diaCompleto(s.fecha_mudanza, regionActiva()),
                })}
              </span>
            </span>
            <span className="ims-busqueda-estado">
              <span>{cuantos(s.cuartos, '{{n}} cuarto tuyo encaja', '{{n}} cuartos tuyos encajan')}</span>
              {s.fecha_creacion && <time dateTime={s.fecha_creacion}>{tp('Publicada {{cuando}}', { cuando: haceCuanto(s.fecha_creacion, regionActiva()) })}</time>}
              {s.ofrecidos > 0 && (
                <span className="ims-estado ims-estado-si">{cuantos(s.ofrecidos, '{{n}} oferta enviada', '{{n}} ofertas enviadas')}</span>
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
      cargando={tp('Cargando ofertas')}
      fallo={tp('No se pudieron cargar tus ofertas.')}
      vacio={<p>{tp('Todavía no has ofrecido ningún cuarto.')}</p>}
    >
      {(o) => (
        <li key={o.oferta_id} className="ims-busqueda-oferta">
          <img src={fotoPublica(o.foto, o.cuarto_id)} alt="" loading="lazy" />
          <span className="ims-busqueda-texto">
            <strong>{o.cuarto_nombre}</strong>
            <span>
              {tp('Ofrecido a {{precio}} / {{periodo}} · a {{distancia}} de {{sede}}', {
                precio: importe(o.precio, o.moneda), periodo: tp(o.periodo), distancia: distancia(o.metros), sede: `${o.sede} (${o.sigla})`,
              })}
            </span>
            {o.precio_cambio && <span>{tp('Ahora lo publicas a {{precio}} / {{periodo}}', { precio: importe(o.publicado.precio, o.publicado.moneda), periodo: tp(o.publicado.periodo) })}</span>}
            {o.mensaje && <q>{o.mensaje}</q>}
          </span>
          <span className="ims-busqueda-estado">
            <span className={`ims-estado ${o.disponible ? 'ims-estado-si' : 'ims-estado-no'}`}>
              {tp(o.disponible ? 'Cuarto disponible' : MOTIVOS[o.motivo] || 'No disponible')}
            </span>
            <span>{o.solicitud_estado === 'Abierta' ? tp('Solicitud abierta') : tp('Solicitud cerrada')}</span>
            {o.fecha_oferta && <time dateTime={o.fecha_oferta}>{tp('Enviada {{cuando}}', { cuando: haceCuanto(o.fecha_oferta, regionActiva()) })}</time>}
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
        title={tp('Solicitudes compatibles')}
        descripcion={tp('Estudiantes que buscan un cuarto como los tuyos. Ofrecer uno no lo reserva ni cambia su precio.')}
      />
      <div className="ims-catalogo">
        <div className="ims-busqueda-vistas" role="group" aria-label={tp('Qué ver')}>
          {VISTAS.map(([valor, texto]) => (
            <button key={texto} type="button" aria-pressed={vista === valor}
              onClick={() => cambiar(valor ? { ver: valor } : {}, { replace: true })}>
              {tp(texto)}
            </button>
          ))}
        </div>
        <section className="ims-superficie" aria-label={tp(VISTAS.find(([valor]) => valor === vista)[1])}>
          {vista ? <Enviadas /> : <Compatibles />}
        </section>
      </div>
    </main>
  );
}
