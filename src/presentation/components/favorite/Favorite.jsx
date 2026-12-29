import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IconoComparar } from '@/presentation/assets/icons/marca';
import { FiCheck, FiHeart, FiLink } from 'react-icons/fi';
import { getFavorites } from '@/infrastructure/services/favorite.service';
import Alert from '@/presentation/components/common/Alert';
import { Button } from '@/presentation/components/common/Button';
import EnlaceParaCopiar from '@/presentation/components/common/EnlaceParaCopiar';
import { Paginator } from '@/presentation/components/common/Paginator';
import { Skeleton, SkeletonArea } from '@/presentation/components/common/skeleton';
import ModalLogin from '@/presentation/components/ModalLogin';
import { RoomCard } from '@/presentation/components/room/RoomCard';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useArriba } from '@/presentation/hooks/useArriba';
import { useHecho } from '@/presentation/hooks/useHecho';
import { useModal } from '@/presentation/hooks/useModal';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { useSedePreferida } from '@/presentation/hooks/useSedePreferida';
import { CAPAS } from '@/shared/capas';
import { muestraDe } from '@/shared/fotos';
import { copiarEnlaceCuarto } from '@/shared/rutasCuarto';
import '@/presentation/components/room/explore.css';
import '@/presentation/components/publico/pagina.css';
import './favoritos.css';

const POR_PAGINA = 12;
const A_COMPARAR = 2;

// el favorito llega con sus propios nombres: la tarjeta del catalogo espera los del cuarto
const cuartoDe = ({ nombre_cuarto: nombre, imagen, ...resto }) => ({ ...resto, nombre, fotos: imagen ? [imagen] : [] });

function Vacio({ titulo, nota, children }) {
  return (
    <div className="favoritos-vacio">
      <FiHeart aria-hidden />
      <h2>{titulo}</h2>
      {nota && <p>{nota}</p>}
      {children}
    </div>
  );
}

function Guardados({ usuarioId }) {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const preferida = useSedePreferida();
  const [orden, setOrden] = useState('');
  const [aviso, setAviso] = useState(null);
  const [enlaceManual, setEnlaceManual] = useState(null);
  // el boton de esa tarjeta dice que el enlace se copio
  const [copiado, celebrar] = useHecho();
  // null: no se esta comparando
  const [elegidos, setElegidos] = useState(null);

  const consultar = useCallback((parametros) => getFavorites(usuarioId, parametros), [usuarioId]);
  const parametros = useMemo(() => (orden ? { orden: 'precio', direccion: orden } : {}), [orden]);
  const { datos, paginacion, cargando, error, irAPagina, recargar } = usePaginado(consultar, { porPagina: POR_PAGINA, parametros });

  if (error) {
    return (
      <div role="alert" className="favoritos-vacio">
        <p>{t('favoritos.error')}</p>
        <Button variant="outline" onClick={recargar}>{t('favoritos.reintentar')}</Button>
      </div>
    );
  }
  if (!datos) {
    return (
      <SkeletonArea label={t('comun.cargando')}>
        <div className="explore"><div className="explore-grid">
          {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="aspect-[4/5] w-full" />)}
        </div></div>
      </SkeletonArea>
    );
  }

  const cuartos = (datos.favoritos ?? []).map(cuartoDe);
  if (!cuartos.length) {
    return (
      <Vacio titulo={t('favoritos.vacio')} nota={t('favoritos.vacioNota')}>
        <Button to="/room">{t('cabecera.cuartos')}</Button>
      </Vacio>
    );
  }

  const total = paginacion?.total ?? cuartos.length;
  const comparables = cuartos.filter(({ publico }) => publico !== false);

  const elegir = (id) => setElegidos((previos) =>
    previos.includes(id) ? previos.filter((otro) => otro !== id) : [...previos, id].slice(0, A_COMPARAR));

  const quitado = async (resultado) => {
    if (resultado === 'error') return setAviso({ mensaje: t('cuartos.favoritoError'), tipo: 'error' });
    setElegidos(null);
    setAviso({ mensaje: t('cuartos.favoritoQuitado') });
    await recargar();
  };

  const copiar = async (cuarto) => {
    const { enlace, copiado: salio } = await copiarEnlaceCuarto(cuarto);
    if (salio) celebrar(cuarto.cuarto_id);
    setEnlaceManual(salio ? null : enlace);
  };

  return (
    <>
      {aviso && <Alert message={aviso.mensaje} type={aviso.tipo} onClose={() => setAviso(null)} />}
      <div className="favoritos-barra">
        <p role="status">
          {elegidos ? t('favoritos.elige', { elegidos: elegidos.length }) : t('favoritos.guardados', { count: total })}
        </p>
        {elegidos ? (
          <div>
            <Button variant="outline" onClick={() => setElegidos(null)}>{t('comun.cancelar')}</Button>
            <Button disabled={elegidos.length < A_COMPARAR} onClick={() => navegar('/room/compare?ids=' + elegidos.join(','))}>
              {t('favoritos.compararElegidos')}
            </Button>
          </div>
        ) : (
          <div>
            <select value={orden} onChange={(e) => setOrden(e.target.value)} aria-label={t('favoritos.ordenarPrecio')}>
              <option value="">{t('favoritos.ordenGuardado')}</option>
              <option value="asc">{t('favoritos.ordenMenor')}</option>
              <option value="desc">{t('favoritos.ordenMayor')}</option>
            </select>
            {comparables.length >= A_COMPARAR && (
              <Button variant="outline" onClick={() => setElegidos([])}><IconoComparar size={18} aria-hidden />{t('favoritos.comparar')}</Button>
            )}
          </div>
        )}
      </div>
      <EnlaceParaCopiar enlace={enlaceManual} onCerrar={() => setEnlaceManual(null)} />

      <div className="explore">
        <ul className="explore-grid entra" aria-busy={cargando}>
          {cuartos.map((cuarto) => {
            const { favorito_id: id, cuarto_id: cuartoId, publico, partner, nombre } = cuarto;
            const cerrado = publico === false;
            return (
              <li key={id} className="favorito">
                {elegidos && !cerrado && (
                  <input type="checkbox" className={`favorito-elegir ${CAPAS.tarjeta}`} checked={elegidos.includes(cuartoId)}
                    disabled={!elegidos.includes(cuartoId) && elegidos.length === A_COMPARAR}
                    onChange={() => elegir(cuartoId)} aria-label={`${t('favoritos.comparar')} ${nombre}`} />
                )}
                <RoomCard cuarto={cuarto} variante="explorar" muestra={muestraDe(cuartoId)} onFavorito={quitado} donde={{ preferida }} />
                <div className="favorito-pie">
                  <span>{partner || t('favoritos.sinPartner')}</span>
                  {!cerrado && (
                    <button type="button" onClick={() => copiar(cuarto)} aria-label={copiado === cuartoId ? undefined : `${t('favoritos.copiar')}: ${nombre}`}>
                      {copiado === cuartoId
                        ? <span className="ui-hecho" role="status"><FiCheck aria-hidden />{t('favoritos.enlaceCopiado')}</span>
                        : <><FiLink aria-hidden />{t('favoritos.copiar')}</>}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <Paginator paginacion={paginacion} onPageChange={irAPagina} />
    </>
  );
}

export default function Favorite() {
  const { t } = useTranslation();
  const { isAuthenticated, usuarioId } = useAuth();
  const acceso = useModal();
  useArriba();

  return (
    <main className="pagina favoritos">
      <header>
        <h1>{t('favoritos.titulo')}</h1>
        <p className="pagina-intro">{t('favoritos.intro')}</p>
      </header>
      {isAuthenticated && usuarioId ? <Guardados key={usuarioId} usuarioId={usuarioId} /> : (
        <Vacio titulo={t('favoritos.iniciaSesion')}>
          <Button onClick={acceso.openModal}>{t('cabecera.iniciarSesion')}</Button>
          <ModalLogin isOpen={acceso.isOpen} onClose={acceso.closeModal} />
        </Vacio>
      )}
    </main>
  );
}
