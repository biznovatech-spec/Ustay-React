import { enlaceCuarto, rutaCuarto } from '@/shared/rutasCuarto';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { FiAlertCircle } from 'react-icons/fi';
import { MdCompare } from 'react-icons/md';
import { getFavorites } from '@/infrastructure/services/favorite.service';
import FavoriteTable from './FavoriteTable';
import EnlaceParaCopiar from '@/presentation/components/common/EnlaceParaCopiar';
import Alert from '@/presentation/components/common/Alert';
import defaultRoomImg from '@/presentation/assets/img/room.png';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useFavorites } from '@/presentation/contexts/FavoritesContext';
import { TableSkeleton } from '@/presentation/components/common/skeleton';
import { usePaginado } from '@/presentation/hooks/usePaginado';

const POR_PAGINA = 5;
const COLUMNAS = ['Miniatura', 'Dirección', 'Partner', 'Tipo', 'Precio', 'Opciones'];

const Favorite = () => {
  const { t } = useTranslation();
  const navegar = useNavigate();
  const { isAuthenticated } = useAuth();
  const { alternar } = useFavorites();
  const usuarioId = localStorage.getItem('userId');
  const [orden, setOrden] = useState('');
  const [aviso, setAviso] = useState(null);
  const [enlaceManual, setEnlaceManual] = useState(null);

  const consultar = useCallback(
    (parametros) => getFavorites(usuarioId, parametros),
    [usuarioId]
  );

  const parametros = useMemo(
    () => (orden ? { orden: 'precio', direccion: orden } : {}),
    [orden]
  );

  const { datos, paginacion, cargando, irAPagina, recargar } = usePaginado(consultar, {
    porPagina: POR_PAGINA,
    parametros,
    activo: Boolean(isAuthenticated && usuarioId),
  });

  const favoritos = (datos?.favoritos || []).map((fav) => ({
    ...fav,
    imagen: fav.imagen || defaultRoomImg,
    partner: fav.partner || t('favoritos.sinPartner'),
  }));

  const quitar = async (favoritoId) => {
    const favorito = favoritos.find((f) => f.favorito_id === favoritoId);
    await alternar(favorito.cuarto_id);
    await recargar();
  };

  const copiar = async (favorito) => {
    const enlace = enlaceCuarto(favorito);
    try {
      await navigator.clipboard.writeText(enlace);
      setEnlaceManual(null);
      setAviso(t('favoritos.enlaceCopiado'));
    } catch {
      setAviso(null);
      setEnlaceManual(enlace);
    }
  };

  // la tabla no pagina ni ordena en el navegador: solo pide otra pagina al servidor
  const ordenar = (direccion) => setOrden((actual) => (actual === direccion ? '' : direccion));

  return (
    <div className="rounded-lg bg-white p-6">
      {aviso && <Alert message={aviso} onClose={() => setAviso(null)} />}

      <EnlaceParaCopiar enlace={enlaceManual} onCerrar={() => setEnlaceManual(null)} />
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-secondary">{t('favoritos.titulo')}</h2>
        <button
          type="button"
          onClick={() => navegar('/room')}
          className="flex items-center gap-2 rounded border border-gray-300 px-3 py-1 text-sm text-gray-500 transition hover:border-gray-400"
        >
          {t('favoritos.comparar')}
          <MdCompare size={16} />
        </button>
      </div>

      {cargando ? (
        <TableSkeleton
          columnas={COLUMNAS}
          filas={POR_PAGINA}
          conMiniatura
          acciones={3}
          label={t('favoritos.titulo')}
        />
      ) : favoritos.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-gray-500">
          <FiAlertCircle size={16} />
          <p>{t(isAuthenticated ? 'favoritos.vacio' : 'favoritos.iniciaSesion')}</p>
        </div>
      ) : (
        <FavoriteTable
          favoritos={favoritos}
          orden={orden}
          onOrden={ordenar}
          onQuitar={quitar}
          onCopiar={copiar}
          onAbrir={(favorito) => navegar(rutaCuarto(favorito))}
          paginacion={paginacion}
          onPageChange={irAPagina}
        />
      )}
    </div>
  );
};

export default Favorite;
