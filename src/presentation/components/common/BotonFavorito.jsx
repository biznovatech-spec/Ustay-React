import { useId, useState } from 'react';

// el corazon de guardar, igual en toda la web. Late al guardarlo, no al cargar la pagina
export default function BotonFavorito({ guardado, etiqueta, onAlternar, ...resto }) {
  const id = 'corazon' + useId().replace(/\W/g, '');
  const [pulsado, pulsar] = useState(false);
  const alternar = (evento) => {
    pulsar(!guardado);
    onAlternar(evento);
  };
  return (
    <button type="button" {...resto} onClick={alternar} aria-pressed={guardado} aria-label={etiqueta}>
      <svg className="corazon" data-salto={(guardado && pulsado) || undefined} viewBox="0 0 24 24" aria-hidden="true"
        fill={guardado ? `url(#${id})` : 'none'} stroke={guardado ? `url(#${id})` : 'currentColor'} strokeWidth="1.75"
        strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2=".6">
            <stop stopColor="var(--naranja)" /><stop offset=".58" stopColor="var(--ambar)" /><stop offset="1" stopColor="var(--miel)" />
          </linearGradient>
        </defs>
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}
