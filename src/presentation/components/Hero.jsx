import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/presentation/components/common/Button'
import { useTranslation } from 'react-i18next'
import { IconoCamino, IconoDueno, IconoVerificada } from '@/presentation/assets/icons/marca'
import { FiArrowDown, FiArrowUpRight } from 'react-icons/fi'
import Daylight from './Daylight'
import './hero.css'

// La entrada sale una vez por carga de página y solo si se abre en la portada.
// Al volver desde otra sección, todo está visible y se puede usar al momento.
let entradaPendiente = /^\/(home\/?)?$/.test(window.location.pathname)

export default function Hero() {
  const { t } = useTranslation()
  const { hash } = useLocation()
  const [phase, setPhase] = useState(() =>
    !entradaPendiente || hash || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'ready' : 'scene'
  )
  useEffect(() => { entradaPendiente = false }, [])
  useEffect(() => {
    if (phase === 'ready') return
    const finish = () => setPhase('ready')
    const skip = event => {
      if (event.key === 'Escape' || event.key === 'Tab') finish()
    }
    // Respaldo si el navegador cancela una animación sin emitir animationend.
    const timer = window.setTimeout(finish, phase === 'scene' ? 2600 : 1200)
    window.addEventListener('keydown', skip)
    window.addEventListener('hashchange', finish)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('hashchange', finish)
    }
  }, [phase])
  const headline = ['heroTitulo', 'heroLinea', 'heroCierre'].map(key => t(`inicio.${key}`))
  return (
    <section className="home-hero" data-intro={hash ? 'ready' : phase}
      onAnimationEnd={event => {
        if (event.animationName === 'rise-home' && phase === 'scene') setPhase('reveal')
        if (event.animationName === 'hero-band-in') setPhase('ready')
      }}>
      <div className="home-scene" aria-hidden="true">
        <Daylight />
        <div className="scene-window">
          <div className="scene-word">{t('inicio.paisaje')}</div>
        </div>
      </div>
      <div className="hero-copy">
        <h1 className="hero-heading">{headline.join(' ')}</h1>
        <div className="hero-actions">
          <Button variant="outline" size="lg" inverse to="/room">
            {t('inicio.heroBoton')}<FiArrowUpRight aria-hidden="true" />
          </Button>
          <Button variant="ghost" inverse href="#nosotros">{t('inicio.conoce')}<FiArrowDown aria-hidden="true" /></Button>
        </div>
      </div>
      <div className="hero-perks-band">
        <ul className="hero-perks">
          <li><IconoCamino />{t('inicio.cerca')}</li>
          <li><IconoVerificada />{t('inicio.verificados')}</li>
          <li><IconoDueno />{t('inicio.directo')}</li>
        </ul>
      </div>
    </section>
  )
}
