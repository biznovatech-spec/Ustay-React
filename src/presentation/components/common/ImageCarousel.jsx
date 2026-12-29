import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiGrid, FiX } from 'react-icons/fi';
import Foto from './Foto';
import { FOTO_POR_DEFECTO, fotoPublica, esMuestra } from '@/shared/fotos';

export default function ImageGallery({ cuarto, children, precio }) {
  const { t } = useTranslation();
  const dialog = useRef(null);
  const [indice, seleccionar] = useState(0);
  const urls = cuarto.fotos.map(f => typeof f === 'string' ? f : f?.url_imagen || f?.foto).filter(Boolean);
  const fotos = urls.map((url, i) => fotoPublica(url, cuarto.cuarto_id, i));
  const meta = cuarto.fotos.filter(f => typeof f === 'string' ? f : f?.url_imagen || f?.foto);
  const pie = [meta[indice]?.ambiente, meta[indice]?.descripcion].filter(Boolean).join(' · ');
  const total = fotos.length;
  const mover = delta => seleccionar(actual => (actual + delta + total) % total);
  const abrir = i => {
    seleccionar(i);
    dialog.current.showModal();
  };
  const reemplazar = e => {
    if (e.currentTarget.getAttribute('src') !== FOTO_POR_DEFECTO) e.currentTarget.src = FOTO_POR_DEFECTO;
  };
  const foto = i => (
    <button className="room-shot" type="button" onClick={() => abrir(i)}
      aria-label={t('cuartos.foto', { numero: i + 1 })} key={i}>
      <Foto src={fotos[i]} alt="" onError={reemplazar} fetchPriority={i === 0 ? 'high' : 'auto'}
        sizes={i === 0 ? '(max-width: 700px) 92vw, 60vw' : '(max-width: 700px) 33vw, 36vw'} />
      {i === 1 && total > 2 && meta[i]?.ambiente && <span className="ambiente-foto">{meta[i].ambiente}</span>}
      {i === 1 && <FiArrowUpRight className="room-expand" />}
      {(i === 3 || (i === 1 && total === 2) || (i === 2 && total === 3)) &&
        <span className="room-count"><FiGrid />{t('detalle.fotos', { count: total })}</span>}
    </button>
  );
  return (
    <div className="room-gallery" data-count={Math.min(total, 4)}>
      <div className="room-cover">
        {total ? foto(0) : <img src={FOTO_POR_DEFECTO} alt="" />}
        {children}
        {urls.some(esMuestra) && <small>{t('portada.example')}</small>}
      </div>
      {total > 1 && foto(1)}
      {precio}
      {total > 2 && <div className="room-thumbs">{foto(2)}{total > 3 && foto(3)}</div>}
      {total > 0 && <dialog className="room-viewer" ref={dialog} aria-label={cuarto.nombre}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') mover(1);
          if (e.key === 'ArrowLeft') mover(-1);
        }}>
        <div className="room-viewer-ambient" aria-hidden="true">
          <img src={fotos[indice]} alt="" loading="lazy" onError={reemplazar} />
        </div>
        <button type="button" aria-label={t('detalle.cerrar')} onClick={() => dialog.current.close()}><FiX /></button>
        <img className="room-viewer-photo" loading="lazy" src={fotos[indice]} onError={reemplazar} alt={pie || t('cuartos.foto', { numero: indice + 1 })} />
        {pie && <span className="pie-foto" aria-live="polite">{pie}</span>}
        <div className="room-viewer-nav">
          {total > 1 && <button aria-label={t('cuartos.fotoAnterior')} onClick={() => mover(-1)}><FiChevronLeft /></button>}
          <span aria-live="polite">{indice + 1} / {total}</span>
          {total > 1 && <button aria-label={t('cuartos.fotoSiguiente')} onClick={() => mover(1)}><FiChevronRight /></button>}
        </div>
      </dialog>}
    </div>
  );
}
