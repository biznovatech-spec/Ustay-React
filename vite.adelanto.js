// Apunta en el index lo que cada direccion va a necesitar, para que el navegador lo pida
// junto con el arranque y no al descubrirlo despues. Los nombres salen de la compilacion.
import { escena, localFrame } from './src/presentation/components/daylightTime.js';

const PAGINAS = {
  '^/(home/?)?$': 'src/presentation/pages/HomePage.jsx',
  '^/room(/|$)': 'src/presentation/pages/RoomPage.jsx',
  '^/IMS/admin': 'src/presentation/components/StaffIMS.jsx',
  '^/IMS/?$': 'src/presentation/partner/content/DashboardContent.jsx',
};
const FOTOS = { '^/room/?$': '/home/bedroom.webp' };

export default function adelanto() {
  return {
    name: 'viveaca-adelanto',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const trozos = Object.values(bundle).filter((pieza) => pieza.type === 'chunk');
        const de = (ruta) => trozos.find((t) => (t.facadeModuleId ?? '').replaceAll('\\', '/').endsWith('/' + ruta));
        const inicial = trozos.find((t) => t.isEntry);
        // un trozo, los que importa y sus estilos, menos lo que ya trae el arranque
        const archivos = (trozo, vistos = new Set([inicial?.fileName, ...(inicial?.imports ?? [])])) => {
          if (!trozo || vistos.has(trozo.fileName)) return [];
          vistos.add(trozo.fileName);
          return [trozo.fileName, ...(trozo.viteMetadata?.importedCss ?? []),
            ...trozo.imports.flatMap((nombre) => archivos(bundle[nombre], vistos))];
        };
        const datos = {
          // el español es el respaldo de los otros dos
          siempre: [...archivos(de('src/App.jsx')), ...archivos(de('src/i18n/locales/es.json'))],
          idiomas: Object.fromEntries(['en', 'pt'].map((i) => [i, archivos(de(`src/i18n/locales/${i}.json`))])),
          paginas: Object.entries(PAGINAS).map(([ruta, archivo]) => [ruta, archivos(de(archivo))]),
          fotos: Object.entries(FOTOS),
          escenas: escenas(bundle),
        };
        return html.replace(/<meta name="viewport"[^>]*>/, (marca) => `${marca}\n    <script>${guion(datos)}</script>`);
      },
    },
  };
}

// la escena de la portada cambia con la hora: una entrada por cada media hora del dia
export const escenaA = (media) => {
  const segundo = localFrame(new Date(2026, 0, 1, media >> 1, media % 2 ? 45 : 15));
  // el video entra cinco segundos antes de la hora
  return escena(Math.max(0, (segundo || 19.95) - 5));
};

const escenas = (bundle) => {
  const archivo = (nombre) => Object.keys(bundle).find((f) => new RegExp(`/cycle-${nombre}-[\\w-]{8}\\.webp$`).test(f));
  return Array.from({ length: 48 }, (_, media) => {
    const nombre = escenaA(media);
    return [archivo(`${nombre}-m`), archivo(nombre)];
  });
};

const guion = (datos) => `(function(d){
var i;try{i=localStorage.getItem('ustay:idioma')}catch(e){}
i=(i||navigator.language||'es').slice(0,2);
var pide=function(u,como){var l=document.createElement('link');if(como){l.rel='preload';l.as=como;if(como=='image')l.fetchPriority='high'}else l.rel='modulepreload';l.crossOrigin=como=='image'?null:'';l.href=u;document.head.appendChild(l)};
var va=function(p){return new RegExp(p[0]).test(location.pathname)};
d.siempre.concat(d.idiomas[i]||[],[].concat.apply([],d.paginas.filter(va).map(function(p){return p[1]}))).filter(function(u,n,t){return t.indexOf(u)==n}).forEach(function(u){pide('/'+u,/css$/.test(u)?'style':'')});
d.fotos.filter(va).forEach(function(p){pide(p[1],'image')});
if(va(['^/(home/?)?$'])){var h=new Date(),e=d.escenas[h.getHours()*2+(h.getMinutes()>29?1:0)],l=document.createElement('link');
l.rel='preload';l.as='image';l.fetchPriority='high';l.imageSrcset='/'+e[0]+' 860w, /'+e[1]+' 1312w';l.imageSizes='(max-width: 700px) 60vw, 100vw';document.head.appendChild(l)}
})(${JSON.stringify(datos)})`.replaceAll('\n', '');
