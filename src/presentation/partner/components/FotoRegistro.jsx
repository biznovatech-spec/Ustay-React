import { useRef, useEffect } from 'react';
import { FiTrash2 } from 'react-icons/fi';
import { tp } from '@/i18n/panel';

export default function Foto({ archivo, indice, onQuitar }) {
  const imagen = useRef(null);
  useEffect(() => {
    const src = URL.createObjectURL(archivo);
    imagen.current.src = src;
    return () => URL.revokeObjectURL(src);
  }, [archivo]);
  return <div className="relative aspect-video overflow-hidden rounded-xl bg-gray-100 md:aspect-[4/3]">
    <img ref={imagen} alt={tp('Foto {{n}}', { n: indice + 1 })} className="size-full object-cover" />
    {indice === 0 && <span className="absolute left-3 top-3 rounded-md bg-secondary px-3 py-1 text-xs font-bold text-white">{tp('Portada')}</span>}
    {onQuitar && <button type="button" aria-label={tp('Quitar foto {{n}}', { n: indice + 1 })} onClick={onQuitar} className="absolute right-3 top-3 rounded-lg bg-white p-2.5 shadow hover:text-red-700"><FiTrash2 /></button>}
  </div>;
}
