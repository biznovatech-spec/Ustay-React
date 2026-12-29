import { useCallback, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowLeft, FiInfo } from 'react-icons/fi';
import { Button } from '@/presentation/components/common/Button';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Skeleton, SkeletonArea } from '@/presentation/components/common/skeleton';
import OfertaRecibida from '@/presentation/components/encuentra/OfertaRecibida';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useChat } from '@/presentation/contexts/ChatContext';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { cerrarSolicitud, obtenerSolicitud, ofertasRecibidas } from '@/infrastructure/services/encuentra.service';
import { regionActiva } from '@/i18n';
import { diaCompleto, distancia, importe } from '@/shared/busqueda';
import { traducirError } from '@/shared/errores';
import { ROLES } from '@/shared/roles';
import '@/presentation/components/encuentra/encuentra.css';

function Cierre({ id, alCerrar }) {
  const { t } = useTranslation();
  const [preguntando, setPreguntando] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState('');

  async function cerrar() {
    if (ocupado) return;
    setOcupado(true);
    setFallo('');
    try {
      const { solicitud } = await cerrarSolicitud(id);
      alCerrar(solicitud);
    } catch (error) {
      setFallo(traducirError(error.message));
      setOcupado(false);
    }
  }

  return (
    <div className="encuentra-cierre">
      <Button size="sm" variant="outline" aria-expanded={preguntando} onClick={() => setPreguntando(!preguntando)}>
        {t('encuentra.cerrar.accion')}
      </Button>
      {preguntando && (
        <div role="group" aria-label={t('encuentra.cerrar.accion')}>
          <p>{t('encuentra.cerrar.aviso')}</p>
          {fallo && <p role="alert" className="encuentra-error">{fallo}</p>}
          <div className="encuentra-acciones">
            <Button size="sm" variant="danger" onClick={cerrar} busy={ocupado}>{t('encuentra.cerrar.confirmar')}</Button>
            <Button size="sm" variant="outline" onClick={() => setPreguntando(false)} disabled={ocupado}>{t('encuentra.cerrar.seguir')}</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Ofertas({ solicitud }) {
  const { t } = useTranslation();
  const { escribirSobreCuarto, preparando } = useChat();
  const id = solicitud.solicitud_id;
  const consultar = useCallback((parametros) => ofertasRecibidas(id, parametros), [id]);
  const { datos, paginacion, cargando, error, irAPagina, recargar } = usePaginado(consultar, { porPagina: 10 });
  const ofertas = datos?.ofertas || [];

  // el chat abre el hilo que ya exista; despues se releen las ofertas por si el cuarto cambio
  async function conversar(cuartoId, ofertaId) {
    await escribirSobreCuarto(cuartoId, ofertaId);
    recargar();
  }

  return (
    <section className="encuentra-seccion" aria-labelledby="encuentra-ofertas">
      <h2 id="encuentra-ofertas">{t('encuentra.recibidas')}</h2>
      {error && (
        <div role="alert" className="encuentra-vacio">
          <p>{t('encuentra.errorOfertas')}</p>
          <Button variant="outline" onClick={recargar}>{t('encuentra.reintentar')}</Button>
        </div>
      )}
      {cargando && !datos && (
        <SkeletonArea label={t('encuentra.cargandoOfertas')}><Skeleton className="h-44 w-full" /></SkeletonArea>
      )}
      {datos && !ofertas.length && (
        <p className="encuentra-vacio">{t(solicitud.estado === 'Abierta' ? 'encuentra.sinOfertas' : 'encuentra.sinOfertasCerrada')}</p>
      )}
      {ofertas.length > 0 && (
        <>
          <p className="encuentra-aviso"><FiInfo aria-hidden />{t('encuentra.noReserva')}</p>
          <ul className="encuentra-ofertas entra">
            {ofertas.map((oferta) => (
              <li key={oferta.oferta_id}>
                <OfertaRecibida oferta={oferta} sede={solicitud.sede} onConversar={conversar} ocupado={preparando} />
              </li>
            ))}
          </ul>
          <Paginator paginacion={paginacion} onPageChange={irAPagina} />
        </>
      )}
    </section>
  );
}

function Detalle({ id }) {
  const { t } = useTranslation();
  const { state } = useLocation();
  const titulo = useRef(null);
  const { datos, error, recargar, setDatos } = useConsulta(useCallback(() => obtenerSolicitud(id), [id]));
  const solicitud = datos?.solicitud;

  if (error) {
    const noExiste = [400, 404].includes(error.status);
    return (
      <div role="alert" className="encuentra-vacio">
        <p>{t(noExiste ? 'encuentra.noExiste' : 'encuentra.errorSolicitud')}</p>
        {!noExiste && <Button variant="outline" onClick={recargar}>{t('encuentra.reintentar')}</Button>}
      </div>
    );
  }
  if (!solicitud) {
    return <SkeletonArea label={t('encuentra.cargando')}><Skeleton className="h-40 w-full" /></SkeletonArea>;
  }

  const datosDe = [
    ['presupuesto', importe(solicitud.presupuesto, solicitud.moneda)],
    ['radio', distancia(solicitud.radio_metros)],
    ['fecha', diaCompleto(solicitud.fecha_mudanza, regionActiva())],
    ['universidad', solicitud.universidad],
  ];
  const abierta = solicitud.estado === 'Abierta';

  // el boton de cerrar desaparece: el foco pasa al titulo, junto al nuevo estado
  const cerrada = (actual) => {
    setDatos({ solicitud: actual });
    titulo.current?.focus();
  };

  return (
    <>
      <header className="encuentra-cabecera">
        <h1 ref={titulo} tabIndex={-1}>{t('encuentra.busco', { tipo: t(`encuentra.tipo.${solicitud.tipo_cuarto}`, { defaultValue: solicitud.tipo_cuarto }), sede: solicitud.sede, sigla: solicitud.sigla })}</h1>
        <p><span className="encuentra-estado" data-estado={solicitud.estado}>{t(`encuentra.estado.${solicitud.estado}`)}</span></p>
      </header>
      {state?.publicada && abierta && !solicitud.ofertas && <p role="status" className="encuentra-aviso">{t('encuentra.publicada')}</p>}
      <dl className="encuentra-datos">
        {datosDe.map(([clave, valor]) => <div key={clave}><dt>{t(`encuentra.dato.${clave}`)}</dt><dd>{valor}</dd></div>)}
        {solicitud.nota && <div className="encuentra-ancho"><dt>{t('encuentra.dato.nota')}</dt><dd>{solicitud.nota}</dd></div>}
      </dl>
      {abierta && <Cierre id={solicitud.solicitud_id} alCerrar={cerrada} />}
      <Ofertas solicitud={solicitud} />
    </>
  );
}

export default function SolicitudPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();
  // la pagina de inicio explica la funcion y ofrece entrar
  if (user?.rol_id !== ROLES.USUARIO) return <Navigate to="/encuentra-por-mi" replace />;

  return (
    <main className="encuentra">
      <Link className="encuentra-volver" to="/encuentra-por-mi"><FiArrowLeft aria-hidden />{t('encuentra.volver')}</Link>
      <Detalle key={id} id={id} />
    </main>
  );
}
