import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiChevronRight, FiFileText, FiHelpCircle, FiShield } from 'react-icons/fi';
import { api } from '@/infrastructure/http';
import { huellaDe } from '@/shared/huella';
import Formulario from './Formulario';
import paginas from './paginas.json';

const enlaces = {
  Descubre: { Inicio: '/home', Nosotros: '/nosotros', Habitaciones: '/room' },
  Estudiantes: { 'Encuentra por mí': '/encuentra-por-mi', Favoritos: '/favorite', 'Mi perfil': '/profile/information', Seguridad: '/profile/security' },
  Partners: { 'Conviértete en Partner': '/ascendPartner', 'Condiciones para Partners': '/legal/partner-terms', Publicaciones: '/legal/listings', Publicidad: '/legal/advertising' },
  Ayuda: { 'Preguntas frecuentes': '/faq', 'Centro de seguridad': '/safety', Contacto: '/contact', 'Libro de Reclamaciones': '/complaints' },
  Legal: { Términos: '/legal/terms', Privacidad: '/legal/privacy', Cookies: '/legal/cookies', Comunidad: '/legal/community', Reservas: '/legal/reservations', Pagos: '/legal/payments', Reembolsos: '/legal/refunds' },
};

function Mapa() {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {Object.entries(enlaces).map(([grupo, items]) => <section key={grupo} className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="mb-3 text-lg font-bold">{grupo}</h2>
      {Object.entries(items).map(([nombre, ruta]) => <Link className="flex items-center justify-between gap-2 border-t border-slate-100 py-3 text-sm hover:text-orange-800" key={ruta} to={ruta}>{nombre}<FiChevronRight /></Link>)}
    </section>)}
  </div>;
}

function texto(linea) {
  return linea.split(/(\*\*[^*]+\*\*|\{\{[^}]+\}\})/g).map((parte, i) => {
    if (parte.startsWith('**')) return <strong key={i}>{parte.slice(2,-2)}</strong>;
    if (parte.startsWith('{{')) return <span key={i} className="rounded-lg bg-amber-50 px-1 text-sm text-amber-900">Pendiente de confirmar</span>;
    return parte;
  });
}

function Bloques({ lineas, ruta }) {
  const tabla = lineas.filter(l => l.startsWith('|') && !l.startsWith('|-'));
  return lineas.map((l, i) => {
    if (l.startsWith('|')) {
      if (l !== tabla[0]) return null;
      return <div key={i} className="overflow-auto rounded-lg border border-gray-200">
        <table className="w-full min-w-[540px] text-left text-sm"><tbody>{tabla.map((fila, j) => {
          const Celda = j ? 'td' : 'th';
          return <tr key={j} className="border-b border-gray-100 first:bg-slate-100">{fila.split('|').slice(1,-1).map((v,k) => <Celda key={k} className="p-3 align-top">{texto(v.trim())}</Celda>)}</tr>;
        })}</tbody></table>
      </div>;
    }
    if (ruta === '/faq' && l.startsWith('**')) {
      const [, pregunta, respuesta] = l.split('**');
      return <details key={i} className="rounded-xl border border-slate-200 open:bg-slate-50">
        <summary className="cursor-pointer p-4 font-semibold marker:text-primary">{pregunta}</summary>
        <p className="px-4 pb-4 text-slate-700">{texto(respuesta || '')}</p>
      </details>;
    }
    if (l.startsWith('### ')) return <h3 key={i} className="font-bold">{l.slice(4)}</h3>;
    if (l.startsWith('- ')) return <p className="flex gap-3" key={i}><span aria-hidden className="text-primary">•</span><span>{texto(l.slice(2))}</span></p>;
    return <p key={i}>{texto(l)}</p>;
  });
}

// deja de ser borrador solo si este texto, letra por letra, es el que se publico
function Vigencia({ ruta }) {
  const { i18n, t } = useTranslation();
  const [vigente, setVigente] = useState(null);
  useEffect(() => {
    let sigue = true;
    if (ruta.startsWith('/legal/')) {
      Promise.all([api.get('/legal/vigentes'), huellaDe(paginas[ruta])])
        .then(([{ documentos }, huella]) => sigue && setVigente(documentos.find(d => d.ruta === ruta && d.huella === huella) ?? null))
        .catch(() => {});
    }
    return () => { sigue = false; };
  }, [ruta]);
  const borrador = { en: 'Spanish draft · For review only', pt: 'Rascunho em espanhol · Somente para revisão' }[i18n.resolvedLanguage] ?? 'Borrador de revisión · Sin vigencia oficial';
  return <p className="mt-4 text-sm text-suave">{vigente
    ? t('terminos.version', { version: vigente.version }) + ' · ' + new Date(vigente.vigente_desde).toLocaleDateString('es-PE', { timeZone: 'America/Lima' })
    : borrador + ' · v0.1 · 13/12/2026'}</p>;
}

export default function Contenido({ ruta }) {
  const { hash } = useLocation();
  const { titulo, inicio, secciones } = paginas[ruta];
  const Icono = ruta === '/safety' ? FiShield : ruta === '/faq' ? FiHelpCircle : FiFileText;
  useEffect(() => {
    const original = document.title;
    document.title = titulo + ' · Viveaca';
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
    return () => { document.title = original; };
  }, [hash, titulo]);
  const indice = <nav aria-label="En esta página" className="flex flex-col gap-1">
    {secciones.map(({ nombre }, i) => <a key={nombre} href={'#tema-' + i} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-orange-50 hover:text-orange-900">{nombre}</a>)}
  </nav>;
  return <main lang="es-PE" className="pb-14 text-secondary">
    <div className="border-b border-linea">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <nav className="mb-6 flex items-center gap-2 text-sm"><Link to="/home">Inicio</Link><FiChevronRight /><Link to="/sitemap">Mapa del sitio</Link></nav>
        <h1 className="flex items-center gap-4 font-semibold leading-tight tracking-tight" style={{ fontSize: 'var(--t-titulo)' }}><Icono className="shrink-0 text-teja" aria-hidden />{titulo}</h1>
        <Vigencia key={ruta} ruta={ruta} />
      </div>
    </div>
    <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
      {ruta === '/sitemap' ? <><p className="mb-5">Algunas páginas requieren iniciar sesión o tener permisos.</p><Mapa /></> :
        <div className="grid items-start gap-6 lg:grid-cols-[255px_minmax(0,1fr)]">
          <aside className="rounded-xl border border-gray-200 bg-white p-4 lg:sticky lg:top-28 lg:max-h-[72vh] lg:overflow-auto">
            <details className="lg:hidden"><summary className="cursor-pointer font-bold">En esta página</summary>{indice}</details>
            <div className="hidden lg:block"><p className="mb-3 px-3 font-bold">En esta página</p>{indice}</div>
          </aside>
          <article className="min-w-0 space-y-7 rounded-2xl border border-gray-200 bg-white p-5 leading-7 shadow-sm sm:p-9">
            <Bloques lineas={inicio} ruta={ruta} />
            {secciones.map(({nombre, lineas}, i) => <section id={'tema-' + i} key={nombre} className="scroll-mt-28 space-y-3 border-b border-gray-100 pb-6">
              <h2 className="text-xl font-bold">{nombre}</h2>
              <Bloques lineas={lineas} ruta={ruta} />
              {ruta === '/contact' && nombre === 'Envíanos un mensaje' && <Formulario />}
              {ruta === '/complaints' && <Formulario libro />}
            </section>)}
            {ruta === '/safety' && <div className="flex flex-wrap gap-3">{['Publicación','Usuario','Pago'].map(tipo => <Link data-variant="outline" className="ui-button" key={tipo} to={'/contact?tema=' + tipo + '#tema-3'}>Reportar {tipo.toLowerCase()}</Link>)}</div>}
            <div className="flex flex-wrap gap-4 text-sm font-semibold underline">{Object.entries(enlaces.Ayuda).filter(([, url]) => url !== ruta).map(([nombre,url]) => <Link key={url} to={url}>{nombre}</Link>)}</div>
          </article>
        </div>}
    </div>
  </main>;
}
