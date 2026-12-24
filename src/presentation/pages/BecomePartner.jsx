import { useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconoCasa, IconoDueno } from '@/presentation/assets/icons/marca';
import { FiArrowDown, FiArrowLeft, FiArrowRight, FiPlus, FiSliders } from 'react-icons/fi';
import { useLocation } from 'react-router-dom';
import { fetchMiSolicitud } from '@/infrastructure/services/partner.service';
import { useAuth } from '../contexts/AuthContext';
import { useConsulta } from '../hooks/useConsulta';
import { Solicitud } from '../components/profile/RequestPartner';
import ModalLogin from '../components/ModalLogin';
import { Button } from '../components/common/Button';
import './become-partner.css';

const scenes = [
  ['single', IconoCasa],
  ['study', IconoDueno],
  ['studio', FiSliders],
];

function Benefits() {
  const { t } = useTranslation();
  const [active, select] = useState(0);
  const move = delta => select(index => (index + delta + scenes.length) % scenes.length);
  return <section id="beneficios" tabIndex={-1} className="partner-benefits">
    <div className="benefit-top">
      <h2>{t('partners.why')}<em>{t('partners.accent')}</em></h2>
      <div>
        <button aria-label={t('partners.prev')} onClick={() => move(-1)}><FiArrowLeft /></button>
        <button aria-label={t('partners.next')} onClick={() => move(1)}><FiArrowRight /></button>
      </div>
    </div>
    <div className="benefit-scenes">
      {scenes.map(([photo, Icon], i) => (
        <button key={photo} aria-pressed={active === i} onClick={() => select(i)}>
          <img src={'/home/' + photo + '.webp'} alt="" loading="lazy" />
          <span className="benefit-icon"><Icon /></span>
          <strong>{t('partners.benefits.' + i + '.0')}</strong>
          {active === i && <span className="benefit-copy">{t('partners.benefits.' + i + '.1')}</span>}
        </button>
      ))}
    </div>
  </section>;
}

export default function BecomePartner() {
  const { t } = useTranslation();
  const { isAuthenticated, loading } = useAuth();
  const { key } = useLocation();
  const consulta = useConsulta(fetchMiSolicitud, { activo: isAuthenticated });
  const [access, setAccess] = useState(false);
  const [started, setStarted] = useState(false);
  const hasRequest = isAuthenticated && (consulta.datos?.ya_es_partner || consulta.datos?.solicitud);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [key]);

  function goTo(id) {
    const target = document.getElementById(id);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return <>
    <main className="become-partner">
      <section className="partner-hero">
        <img src="/home/partner.webp" alt="" fetchPriority="high" />
        <div>
          <h1>{t('partners.first')}<br /><em>{t('partners.second')}</em></h1>
          <p className="partner-intro">{t('partners.intro')}</p>
          <div className="partner-actions">
            <Button type="button" variant="outline" size="lg" inverse onClick={() => goTo('solicitud')}>{t(hasRequest ? 'partners.status' : 'partners.start')} <FiArrowRight aria-hidden="true" /></Button>
            <Button type="button" variant="ghost" inverse onClick={() => goTo('beneficios')}>{t('partners.overview')} <FiArrowDown aria-hidden="true" /></Button>
          </div>
        </div>
      </section>
      <Benefits />
      <section id="solicitud" className="partner-apply" tabIndex={-1}>
        <div className="partner-guide">
          <h2>{t('partners.apply')}</h2>
          <ol>
            {t('partners.steps', { returnObjects: true }).map(([title, body], i) => (
              <li key={title}>
                <span aria-hidden="true">0{i + 1}</span>
                <div><h3>{title}</h3><p>{body}</p></div>
              </li>
            ))}
          </ol>
          <div className="partner-legal">
            <a href="/legal/partner-terms" target="_blank" rel="noreferrer">{t('partners.terms')}</a>
            <a href="/legal/privacy" target="_blank" rel="noreferrer">{t('partners.privacy')}</a>
          </div>
        </div>
        <div className="partner-sheet">
          <Solicitud consulta={consulta} invitado={!isAuthenticated} validando={loading}
            registrado={started && isAuthenticated} abrirAcceso={() => { setStarted(true); setAccess(true); }} />
        </div>
      </section>
      <section className="partner-faq">
        <h2>{t('partners.faq')}<em>{t('partners.faqAccent')}</em></h2>
        <div>
          {t('partners.answers', { returnObjects: true }).map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<FiPlus aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
    <ModalLogin isOpen={access && !isAuthenticated} onClose={() => setAccess(false)} soloCorreo mensaje={t('partners.login')} />
  </>;
}
