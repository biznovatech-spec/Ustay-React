import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const archivos = readdirSync('src', { recursive: true })
  .map(ruta => join('src', ruta).replaceAll('\\', '/'))
  .filter(ruta => /\.(css|jsx?)$/.test(ruta))
  .map(ruta => [ruta, readFileSync(ruta, 'utf8')]);

const buscar = (filtro, patron, vale = () => false) => archivos
  .filter(([ruta]) => filtro(ruta))
  .flatMap(([ruta, texto]) => [...texto.matchAll(patron)].filter(m => !vale(m)).map(m => `${ruta}: ${m[0]}`));

// donde se definen los colores, y dibujos que llevan los suyos
const PALETA = ['src/presentation/assets/marca.css', 'src/index.css'];
const DIBUJOS = /(Vivienda|Habitacion|SupportContent|icons\/marca|pagos\/(DestinoPago|Comprobante))\.jsx$/;

describe('la marca', () => {
  it('ninguna hoja de estilos escribe un color solido suelto', () => {
    expect(buscar(ruta => ruta.endsWith('.css') && !PALETA.includes(ruta), /#(?:[\da-f]{6}|[\da-f]{3})\b/gi)).toEqual([]);
  });

  it('los componentes usan los colores de la marca', () => {
    expect(buscar(ruta => /\.jsx?$/.test(ruta) && !DIBUJOS.test(ruta), /['"[]#(?:[\da-f]{6}|[\da-f]{3})(?=['"\]])/gi)).toEqual([]);
  });

  it('las sombras y los velos son calidos', () => {
    const calido = ([, r, , b]) => parseInt(b, 16) <= parseInt(r, 16);
    expect(buscar(ruta => ruta.endsWith('.css'), /#([\da-f]{2})([\da-f]{2})([\da-f]{2})[\da-f]{2}\b/gi, calido)).toEqual([]);
  });

  it('no vuelven los azules de fabrica', () => {
    expect(buscar(ruta => ruta !== 'src/index.css', /\b(?:blue|sky|indigo|cyan|violet|purple|teal)-\d{2,3}\b/g)).toEqual([]);
  });

  it('los iconos son los propios o los de Feather, salvo los logos', () => {
    const logos = ['FcGoogle', 'FaWhatsapp'];
    expect(buscar(() => true, /import \{([^}]*)\} from ['"]react-icons\/(?!fi['"])\w+['"]/g,
      ([, nombres]) => nombres.split(',').every(n => logos.includes(n.trim())))).toEqual([]);
  });
});
