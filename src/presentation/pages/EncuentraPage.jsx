import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiInfo, FiPlus } from 'react-icons/fi';
import { Button } from '@/presentation/components/common/Button';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Skeleton, SkeletonArea } from '@/presentation/components/common/skeleton';
import ModalLogin from '@/presentation/components/ModalLogin';
import FormularioBusqueda from '@/presentation/components/encuentra/FormularioBusqueda';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useModal } from '@/presentation/hooks/useModal';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { misSolicitudes } from '@/infrastructure/services/encuentra.service';
import { regionActiva } from '@/i18n';
import { diaCompleto, distancia, importe } from '@/shared/busqueda';
import { ROLES } from '@/shared/roles';
import '@/presentation/components/encuentra/encuentra.css';

function Solicitudes() {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const [escribiendo, setEscribiendo] = useState(false);
  const [cancelado, setCancelado] = useState(false);
  const { datos, paginacion, cargando, error, irAPagina, recargar } = usePaginado(misSolicitudes, { porPagina: 10 });
  const solicitudes = datos?.solicitudes || [];
  const primera = Boolean(datos) && paginacion?.total === 0;

  if (cargando && !datos) {
    return (
      <SkeletonArea label={t('encuentra.cargando')}>
        <Skeleton className="mb-3 h-24 w-full" /><Skeleton className="h-24 w-full" />
      </SkeletonArea>
    );
  }
  if (error && !datos) {
    return (
      <div role="alert" className="encuentra-vacio">
        <p>{t('encuentra.errorCargar')}</p>
        <Button variant="outline" onClick={recargar}>{t('encuentra.reintentar')}</Button>
      </div>
    );
  }

  const publicada = ({ solicitud_id: id }) => navegar(`/encuentra-por-mi/${id}`, { state: { publicada: true } });

  return (
    <>
      {primera || escribiendo
        ? <FormularioBusqueda alPublicar={publicada} alCancelar={primera ? undefined : () => { setEscribiendo(false); setCancelado(true); }} />
        : <Button autoFocus={cancelado} onClick={() => setEscribiendo(true)}><FiPlus aria-hidden />{t('encuentra.nueva')}</Button>}

      {!primera && (
        <section className="encuentra-seccion" aria-labelledby="encuentra-mias">
          <h2 id="encuentra-mias">{t('encuentra.mias')}</h2>
          <ul className="encuentra-lista">
            {solicitudes.map((s) => (
              <li key={s.solicitud_id}>
                <Link to={`/encuentra-por-mi/${s.solicitud_id}`}>
                  <span className="encuentra-fila-texto">
                    <strong>{t('encuentra.busco', { tipo: t(`encuentra.tipo.${s.tipo_cuarto}`, { defaultValue: s.tipo_cuarto }), sede: s.sede, sigla: s.sigla })}</strong>
                    <span>
                      {t('encuentra.resumen', {
                        presupuesto: importe(s.presupuesto, s.moneda), radio: distancia(s.radio_metros),
                        fecha: diaCompleto(s.fecha_mudanza, regionActiva()),
                      })}
                    </span>
                  </span>
                  <span className="encuentra-fila-estado">
                    <span className="encuentra-estado" data-estado={s.estado}>{t(`encuentra.estado.${s.estado}`)}</span>
                    <span>{t('encuentra.ofertas', { count: s.ofertas })}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Paginator paginacion={paginacion} onPageChange={irAPagina} />
        </section>
      )}
    </>
  );
}

export default function EncuentraPage() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const acceso = useModal();

  return (
    <main className="encuentra">
      <header className="encuentra-cabecera">
        <h1>{t('encuentra.titulo')}</h1>
        <p>{t('encuentra.intro')}</p>
      </header>
      <p className="encuentra-aviso"><FiInfo aria-hidden />{t('encuentra.noReserva')}</p>

      {!isAuthenticated && (
        <div className="encuentra-vacio">
          <p>{t('encuentra.entra')}</p>
          <Button onClick={acceso.openModal}>{t('cabecera.iniciarSesion')}</Button>
          <ModalLogin isOpen={acceso.isOpen} onClose={acceso.closeModal} />
        </div>
      )}
      {isAuthenticated && user?.rol_id !== ROLES.USUARIO && (
        <div className="encuentra-vacio">
          <p>{t(user?.rol_id === ROLES.PARTNER ? 'encuentra.eresPartner' : 'encuentra.soloEstudiantes')}</p>
          {user?.rol_id === ROLES.PARTNER && <Button to="/IMS/encuentra">{t('encuentra.irAlPanel')}</Button>}
        </div>
      )}
      {isAuthenticated && user?.rol_id === ROLES.USUARIO && <Solicitudes />}
    </main>
  );
}
