import { useState } from 'react';
import { variantes } from '@/shared/fotos';

// una foto que baja al tamaño en que se ve. Si el tamaño pedido falla, usa la original
export default function Foto({ src, sizes, onError, ...resto }) {
  const [entera, usarEntera] = useState(null);
  const lista = entera === src ? undefined : variantes(src);
  return <img {...resto} srcSet={lista} sizes={lista && sizes} src={src}
    onError={evento => lista ? usarEntera(src) : onError?.(evento)} />;
}
