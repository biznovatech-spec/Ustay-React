import { useEffect, useRef, useState } from 'react';
import { prefiereQuieto } from '@/shared/movimiento';

const DURA = 700;
const entero = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 0 });
const escribirEntero = (valor) => entero.format(Math.round(valor));

// una cifra que sube hasta su valor al aparecer. Los lectores de pantalla oyen solo la definitiva
export default function Cuenta({ valor, escribir = escribirEntero }) {
  const [quieto] = useState(prefiereQuieto);
  const [visto, ver] = useState(0);
  const actual = useRef(0);

  useEffect(() => {
    if (quieto) return;
    const origen = actual.current;
    let inicio, cuadro;
    const paso = (ahora) => {
      inicio ??= ahora;
      const avance = Math.min(1, (ahora - inicio) / DURA);
      actual.current = origen + (valor - origen) * (1 - (1 - avance) ** 3);
      ver(actual.current);
      if (avance < 1) cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [valor, quieto]);

  if (quieto) return escribir(valor);
  return <><span aria-hidden="true" className="cifra-viva">{escribir(visto)}</span><span className="sr-only">{escribir(valor)}</span></>;
}
