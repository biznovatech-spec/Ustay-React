import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { fetchTestimonials } from '@/infrastructure/services/testimonial.service';
import { TestimonialsSkeleton } from '@/presentation/components/common/skeleton';
export default function Testimonials() {
    const { t } = useTranslation();
    const [testimonios, setTestimonios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [sinAvatar, setSinAvatar] = useState({});
    const [active, setActive] = useState(0);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        let vigente = true;

        fetchTestimonials()
            .then((data) => {
                if (vigente) setTestimonios(data);
            })
            .catch((error) => {
                console.error('Error al cargar testimonios:', error);
                if (vigente) setTestimonios([]);
            })
            .finally(() => {
                if (vigente) setCargando(false);
            });

        return () => {
            vigente = false;
        };
    }, []);

    // si no hay testimonios la seccion no se dibuja
    if (!cargando && testimonios.length === 0) return null;

    const count = testimonios.length;
    const move = step => setActive(index => index + step);
    // Las posiciones conservan su identidad incluso al cruzar el final del catálogo.
    const carousel = !expanded && count > 1;
    const visible = carousel ? [-2, -1, 0, 1, 2].map(offset => {
        const position = active + offset;
        const index = ((position % count) + count) % count;
        return { ...testimonios[index], offset, position };
    }) : testimonios;

    return (
        <section className="stay-center stay-reviews" id="testimonios">
            <span className="sr-only">{t('inicio.testimoniosEtiqueta')}</span>
            <div className="stay-review-ornament" aria-hidden="true">
                <svg viewBox="0 0 44 32" width="44" height="32">
                    <defs>
                        <linearGradient id="review-amber" x2="100%" y2="75%">
                            <stop stopColor="var(--ember-bright)"/>
                            <stop offset="1" stopColor="var(--miel)"/>
                        </linearGradient>
                    </defs>
                    <path fill="url(#review-amber)" d="M19 1C8 4 1 13 1 22a9 9 0 1 0 10-9c1-4 4-7 9-9ZM42 1C31 4 24 13 24 22a9 9 0 1 0 10-9c1-4 4-7 9-9Z"/>
                </svg>
            </div>
            <h2>{t('portada.stories.0')} <em>{t('portada.stories.1')}</em></h2>
            {cargando ? <TestimonialsSkeleton /> : <>
                {!expanded && count > 1 && <div className="stay-review-nav">
                    <button type="button" aria-label={t('portada.prevReview')} onClick={() => move(-1)}><FiArrowLeft/></button>
                    <button type="button" aria-label={t('portada.nextReview')} onClick={() => move(1)}><FiArrowRight/></button>
                </div>}
                <div id="stay-reviews-list"
                    className={expanded ? 'stay-review-list' : 'stay-stories'} aria-live="polite">
                    {visible.map(({ testimonio_id: id, testimonio, nombre, cargo, avatar, offset = 0, position }) =>
                        <figure key={carousel ? 'slide-' + position : id} aria-hidden={offset !== 0}
                            style={{ '--offset': offset }}>
                            {avatar && !sinAvatar[id] ?
                                <img src={avatar} alt={nombre} loading={carousel ? 'eager' : 'lazy'}
                                    onError={() => setSinAvatar(prev => ({ ...prev, [id]: true }))}/> :
                                <span>{(nombre || 'U')[0].toUpperCase()}</span>}
                            <figcaption><strong>{nombre}</strong>{cargo}</figcaption>
                            <blockquote>“{testimonio}”</blockquote>
                        </figure>)}
                </div>
                {count > 1 && <button type="button" data-variant="outline" className="ui-button stay-link" aria-expanded={expanded}
                    aria-controls="stay-reviews-list" onClick={() => setExpanded(value => !value)}>
                    {t(expanded ? 'portada.lessReviews' : 'portada.allReviews')}
                </button>}
            </>}
        </section>
    );
}
