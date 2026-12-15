import { useEffect, useState } from 'react';
import { FiArrowUp } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { CAPAS } from '@/shared/capas';
import './back-to-top.css';

export default function BackToTop() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function updateVisibility() {
      const page = document.scrollingElement;
      const viewportHeight = document.documentElement.clientHeight;
      setVisible(Boolean(page && page.scrollHeight > 4 * viewportHeight &&
        window.scrollY >= 1.5 * viewportHeight));
    }

    const observer = new ResizeObserver(updateVisibility);
    observer.observe(document.body);
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);
    updateVisibility();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  if (!visible) return null;

  function goToTop() {
    document.getElementById('page-start')?.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  return (
    <button type="button" className={`vive-back-to-top ${CAPAS.cabecera}`} onClick={goToTop}>
      <FiArrowUp aria-hidden="true" />
      <span>{t('pie.arriba')}</span>
    </button>
  );
}
