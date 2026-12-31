import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  IconoCamino, IconoCasa, IconoComparar, IconoDueno, IconoEncuentra, IconoMudanza, IconoUniversidad,
} from '@/presentation/assets/icons/marca';
import { FiArrowRight, FiPlus } from 'react-icons/fi';
import { fetchFiltrosCuarto } from '@/infrastructure/services/room.service';
import Hero from '../components/Hero';
import Testimonials from '../components/Testimonials';
import Foto from '../components/common/Foto';
import './home.css';
import './home-motion.css';

const Quarters = lazy(() => import('../components/Quarters'));

const stepIcons = [IconoEncuentra, IconoComparar, IconoDueno, IconoMudanza];
const spaces = [['Simple', 'bedroom'], ['Minidepartamento', 'studio'], ['Compartido', 'twin']];

const introIcons = [IconoCasa, IconoUniversidad, IconoCamino, IconoDueno];

function useEntrance(ready = true, onEnter, threshold = 0) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!ready || !node || !window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    node.dataset.motion = 'pending';
    let cancel;
    function enter() {
      if (node.dataset.motion !== 'pending') return;
      observer.disconnect();
      node.dataset.motion = 'entered';
      cancel = onEnter?.(node);
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= threshold)) enter();
    }, { rootMargin: threshold ? '0px 0px -48px' : '0px', threshold });
    node.addEventListener('focusin', enter, { once: true });
    observer.observe(node);
    return () => {
      node.removeEventListener('focusin', enter);
      observer.disconnect();
      cancel?.();
      delete node.dataset.motion;
    };
  }, [ready, onEnter, threshold]);
  return ref;
}

function IntroCard({ icon: Icon, text: [title, description] }) {
  const ref = useEntrance(true, undefined, 0.5);
  return <li className="stay-intro-card" ref={ref}>
    <div className="stay-flip">
      <div className="stay-face stay-cover" aria-hidden="true"><Icon /></div>
      <div className="stay-face">
        <Icon aria-hidden />
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  </li>;
}

function Title({ words }) {
  return <h2>{words[0]} <em>{words[1]}</em></h2>;
}

// coloca cada zona donde le toca: el este a la derecha y el norte arriba, con margen para que
// la etiqueta no se salga. Si todas caen en el mismo punto, se reparten en linea
export const situarZonas = (zonas, margen = 16) => {
  const dentro = zonas.filter((z) => Number.isFinite(z.latitud) && Number.isFinite(z.longitud));
  if (dentro.length !== zonas.length || !zonas.length) return null;

  const ancho = 100 - margen * 2;
  const entre = (valor, minimo, maximo, invertido) => {
    if (maximo === minimo) return 50;
    const parte = (valor - minimo) / (maximo - minimo);
    return margen + (invertido ? 1 - parte : parte) * ancho;
  };
  const longitudes = zonas.map((z) => z.longitud);
  const latitudes = zonas.map((z) => z.latitud);

  return zonas.map((z) => ({
    ...z,
    izquierda: entre(z.longitud, Math.min(...longitudes), Math.max(...longitudes), false),
    arriba: entre(z.latitud, Math.min(...latitudes), Math.max(...latitudes), true),
  }));
};

// el mapa marca las tres zonas con mas cuartos publicados: una zona vacia no se dibuja
export function Zones({ copy, t }) {
  const [conteo, setConteo] = useState(null);
  useEffect(() => {
    fetchFiltrosCuarto().then((d) => setConteo(d?.conteoZonas || [])).catch(() => setConteo([]));
  }, []);
  const elegidas = [...(conteo || [])].sort((a, b) => b.cuartos - a.cuartos).slice(0, 3);
  const situadas = situarZonas(elegidas);
  const zonas = elegidas.map((z) => z.zona);
  const panel = useEntrance(zonas.length > 0);
  if (!zonas.length) return null;

  return <section id="zonas" className="stay-zones">
    <div className="stay-zone-panel" ref={panel}>
      <div className="stay-map" role="group" aria-label={copy.map}>
        {(situadas || elegidas).map((z) =>
          <Link key={z.zona} to={'/room?zona=' + encodeURIComponent(z.zona)}
            style={situadas ? { left: z.izquierda + '%', top: z.arriba + '%' } : undefined}>{z.zona}</Link>)}
      </div>
      <div className="stay-zone-copy">
        <h2><em>{copy.near[0]}</em> {copy.near[1]}</h2>
        <p>{t('portada.zones', { zonas: zonas.join(', ') })}</p>
        <Link data-variant="outline" className="ui-button stay-link" to="/room">{copy.explore}<FiArrowRight aria-hidden/></Link>
      </div>
    </div>
  </section>;
}

function countUp(node) {
  const counters = [...node.querySelectorAll('[data-value]')];
  const start = performance.now();
  let frame;
  function tick(now) {
    const progress = Math.min(1, Math.max(0, (now - start) / 1050));
    for (const counter of counters) {
      counter.textContent = Math.round(Number(counter.dataset.value) * (1 - (1 - progress) ** 3));
    }
    if (progress < 1) frame = requestAnimationFrame(tick);
  }
  tick(start);
  return () => cancelAnimationFrame(frame);
}

function Numbers({ copy, total }) {
  const [options, setOptions] = useState(null);
  useEffect(() => {
    fetchFiltrosCuarto().then(setOptions).catch(() => setOptions(null));
  }, []);
  const values = [total, options?.tipos?.length, options?.zonas?.length];
  const ready = values.every(Number.isFinite);
  const ref = useEntrance(ready, countUp);
  if (!ready) return null;
  return <dl ref={ref} className="stay-counts" aria-label={copy.numbers.join(' ')}>
    {copy.stats.map((label, i) => <div key={label}>
      <dt>{label}</dt>
      <dd><span className="sr-only">{values[i]}</span><span aria-hidden="true" data-value={values[i]}>{values[i]}</span></dd>
    </div>)}
  </dl>;
}

export default function HomeSection() {
  const { t } = useTranslation();
  const copy = t('portada', { returnObjects: true });
  const [total, setTotal] = useState(null);
  const listings = useEntrance(total > 0);
  const tiles = useEntrance();
  const steps = useEntrance();
  const banner = useEntrance();

  return <>
    <Hero />
    <div className="stay-home">
      <section id="nosotros" className="stay-intro" aria-labelledby="stay-intro-title">
        <div className="stay-intro-copy">
          <h2 id="stay-intro-title">{copy.intro[0]} <em>{copy.intro[1]}</em></h2>
          <p>{copy.about}</p>
          <Link className="ui-button stay-link" to="/room">
            {copy.introAction}<FiArrowRight aria-hidden />
          </Link>
        </div>
        <div className="stay-intro-visual">
          <span className="stay-intro-word" aria-hidden="true">{copy.introWord}</span>
          <ul className="stay-intro-cards" role="list">
            {introIcons.map((Icon, index) =>
              <IntroCard key={index} icon={Icon} text={copy.introCards[index]}/>)}
          </ul>
        </div>
      </section>

      <section id="alojamientos" className="stay-listings" aria-labelledby="stay-listings-title">
        <div className="stay-listings-heading">
          <span className="stay-listings-word" aria-hidden="true">{copy.galleryTitle}</span>
          {total > 0 && (
            <div className="stay-listings-count">
              <strong>{total}</strong>
              <span>{copy.stats[0]}</span>
            </div>
          )}
          <h2 id="stay-listings-title">
            <span>{copy.galleryLead}</span>
            {copy.galleryTitle}
          </h2>
          <div className="stay-listings-action">
            <p>{copy.galleryDescription}</p>
            <Link data-variant="outline" className="ui-button" to="/room">{copy.galleryAction}<FiArrowRight aria-hidden /></Link>
          </div>
        </div>
        <div ref={listings} className="stay-gallery-entry"><Suspense fallback={<div className="stay-gallery-loading" />}><Quarters onTotal={setTotal}/></Suspense></div>
      </section>

      <section id="espacios" className="stay-choice">
        <div className="stay-choice-copy">
          <h2>{copy.space.join(' ')}</h2>
          <p>{copy.choose}</p>
          <Link data-variant="outline" data-inverse className="ui-button stay-link" to="/room">{copy.introAction}<FiArrowRight aria-hidden /></Link>
        </div>
        <div className="stay-tiles" ref={tiles}>
          {spaces.map(([type, photo], i) => (
            <Link key={type} to={'/room?tipo=' + type}>
              <div className="stay-choice-image">
                <Foto loading="lazy" src={'/home/' + photo + '.webp'} sizes="(max-width: 700px) 85vw, 30vw" alt="" />
              </div>
              <h3>{copy.spaceCards[i][0]}</h3>
              <p>{copy.spaceCards[i][1]}</p>
              <span>{copy.spaceAction}<FiArrowRight aria-hidden /></span>
            </Link>
          ))}
        </div>
      </section>
      <Zones copy={copy} t={t}/>
      <section className="stay-center stay-process">
        <Title words={copy.start}/>
        <div className="stay-steps" ref={steps}>
          <svg className="stay-route" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M-2000 0 H-250 C0 0 250 210 500 210 S1000 0 1250 0 H3000"
              fill="none" stroke="var(--borde)" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
            <g fill="currentColor" stroke="white" strokeWidth="4">
              <circle cx="235" cy="150" r="6"/>
              <circle cx="500" cy="210" r="6"/>
              <circle cx="765" cy="150" r="6"/>
            </g>
          </svg>
          <ol>
            {stepIcons.map((Icon, i) => (
              <li key={copy.steps[i][0]}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <Icon aria-hidden="true" strokeWidth={1.45}/>
                <h3>{copy.steps[i][0]}</h3>
                <p>{copy.steps[i][1]}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="stay-overview" id="propietarios">
        <div className="stay-banner" ref={banner}>
          <div className="stay-banner-copy">
            <h2>{copy.study}</h2>
            <p>{copy.overview}</p>
            <div className="stay-banner-actions">
              <Link data-variant="outline" className="ui-button" to="/room">{copy.browse}<FiArrowRight aria-hidden/></Link>
              <Link data-variant="ghost" className="ui-button" to="/ascendPartner">{copy.listProperty}</Link>
            </div>
          </div>
          <div className="stay-banner-photo">
            <img loading="lazy" src="/home/study.webp" alt=""/>
          </div>
        </div>
        <Numbers copy={copy} total={total}/>
      </section>
      <Testimonials/>
      <section className="stay-split stay-faq" id="ayuda">
        <div><Title words={copy.help}/><p>{copy.more}</p></div>
        <div>{copy.faq.map(([question, answer]) =>
          <details name="stay-faq" key={question}>
            <summary>{question}<FiPlus aria-hidden/></summary>
            <p>{answer}</p>
          </details>)}</div>
      </section>
    </div>
  </>;
}
