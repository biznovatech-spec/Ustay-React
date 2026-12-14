import { useTranslation } from 'react-i18next';
import { FiArrowUp, FiBookOpen, FiChevronDown, FiClock, FiMail, FiPhone } from 'react-icons/fi';
// import { FiSmartphone } from 'react-icons/fi';
// import { FaApple, FaGooglePlay } from 'react-icons/fa';
import { IconLogo } from '@/presentation/assets/icons/icon-logo';
// import qr from '@/presentation/assets/img/qr-aplication.png';

const acceso = [
  ['inicio', '/home'], ['cuartos', '/room'], ['nosotros', import.meta.env.DEV ? '/nosotros' : '/contact'],
  ['partner', '/ascendPartner'],
];
const ayuda = [['faq', '/faq'], ['seguridad', '/safety'], ['contacto', '/contact'], ['mapa', '/sitemap']];
const legal = [
  ['terminos', '/legal/terms'], ['privacidad', '/legal/privacy'], ['cookies', '/legal/cookies'],
  ['condiciones', '/legal/partner-terms'], ['publicidad', '/legal/advertising'],
  ['reservas', '/legal/reservations'], ['pagos', '/legal/payments'], ['reembolsos', '/legal/refunds'],
];
const enlace = 'inline-flex items-center gap-2.5 text-white/80 transition-colors hover:text-white hover:underline underline-offset-4';

function Grupo({ titulo, enlaces }) {
  const { t } = useTranslation();
  const lista = (
      <ul className="space-y-2.5">
        {enlaces.map(([clave, ruta]) => <li key={clave}>
          <a className={enlace} href={ruta}>{t('pie.' + clave)}</a>
        </li>)}
      </ul>
  );
  return (
    <nav aria-label={t('pie.' + titulo)}>
      <details className="group border-y border-white/15 sm:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-bold">
          {t('pie.' + titulo)}<FiChevronDown className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-4">{lista}</div>
      </details>
      <div className="hidden sm:block">
        <h2 className="mb-4 text-base font-bold">{t('pie.' + titulo)}</h2>
        {lista}
      </div>
    </nav>
  );
}

export default function Footer({ className = '' }) {
  const { t } = useTranslation();
  return (
    <footer className={'bg-secondary-dark text-sm leading-relaxed text-white ' + className}>
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className={'grid gap-x-8 gap-y-4 py-8 sm:gap-y-9 sm:py-10 sm:grid-cols-2 lg:py-12 ' +
          (import.meta.env.DEV ? 'lg:grid-cols-[1.45fr_1fr_1fr]' : 'lg:grid-cols-[1.45fr_1fr]')}>
          <div className="space-y-5">
            <div>
              <a href="/home" className="inline-flex items-center gap-1 text-2xl font-bold" aria-label="U Stay">
                <IconLogo className="size-9" />Stay
              </a>
              <p className="mt-2 max-w-[29ch] text-white/75">{t('pie.lema')}</p>
            </div>
            <address className="flex flex-col items-start gap-2 not-italic">
              <a href="tel:+51918955833" className={enlace}><FiPhone aria-hidden="true" />+51 918 955 833</a>
              <a href="mailto:ustayalquileres@gmail.com" className={enlace}><FiMail aria-hidden="true" />ustayalquileres@gmail.com</a>
            </address>
            <div className="space-y-1 text-white/75">
              <h2 className="flex items-center gap-2.5 font-semibold text-white"><FiClock aria-hidden="true" />{t('pie.horario')}</h2>
              <p>{t('pie.semana')}</p>
            </div>
          </div>
          <Grupo titulo="enlaces" enlaces={import.meta.env.DEV ? [...acceso, ...ayuda] : acceso} />
          {import.meta.env.DEV && <Grupo titulo="legal" enlaces={legal} />}
          {/* Descarga de la app desactivada temporalmente.
          <section className="mt-3 flex flex-col items-start sm:mt-0 lg:justify-self-end">
            <h2 className="mb-4 flex items-center gap-2 text-base font-bold"><FiSmartphone aria-hidden="true" />{t('pie.descarga')}</h2>
            <div className="flex items-center gap-4 lg:flex-col">
              <a href="https://qr.me-qr.com/v9MoDIrh" target="_blank" rel="noopener noreferrer"
                className="shrink-0 rounded-xl bg-white p-3 transition-shadow hover:ring-4 hover:ring-white/20">
                <img src={qr} alt={t('pie.qr')} width="120" height="120" className="size-28 brightness-0 lg:size-[120px]" />
              </a>
              <div className="flex flex-col gap-3 lg:items-center">
                <div className="flex items-center gap-4 text-white/80" aria-label="iOS, Android"><FaApple size={24} /><FaGooglePlay size={20} /></div>
                <p className="max-w-[22ch] text-xs leading-5 text-white/70 lg:text-center">{t('pie.escanear')}</p>
              </div>
            </div>
          </section>
          */}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 py-5">
          <p className="text-xs text-white/70">{t('pie.derechos', { year: new Date().getFullYear() })}</p>
          <p className="flex flex-col items-center gap-1 text-xs text-white/85">
            {t('pie.desarrollo')}
            <span className="inline-flex items-center gap-2 text-sm font-bold text-sky-400">
              <svg aria-hidden="true" viewBox="0 0 28 20" className="h-5 w-6" fill="currentColor">
                <path d="M2 16v-4a9 9 0 0 1 9-9 10 10 0 0 0-4 8v5a2.5 2.5 0 0 1-5 0Zm24 0v-4a9 9 0 0 0-9-9 10 10 0 0 1 4 8v5a2.5 2.5 0 0 0 5 0ZM11 16v-5c0-3 1-5 3-7 2 2 3 4 3 7v5a3 3 0 0 1-6 0Z"/>
                <circle cx="24" cy="3" r="2"/>
              </svg>
              M3Biznovatech
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-5">
            {import.meta.env.DEV && <a className={enlace} href="/complaints"><FiBookOpen aria-hidden="true" />{t('pie.reclamaciones')}</a>}
            <button type="button" aria-label={t('pie.arriba')} title={t('pie.arriba')}
              className="grid size-10 place-items-center rounded-full border border-white/25 transition-colors hover:bg-white hover:text-secondary-dark"
              onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
              <FiArrowUp size={18} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
