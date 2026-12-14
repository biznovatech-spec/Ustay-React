import { Button } from '@/presentation/components/common/Button'
import { useTranslation } from 'react-i18next'
import { FiArrowDown, FiArrowUpRight, FiMapPin, FiShield, FiUsers } from 'react-icons/fi'
import Daylight from './Daylight'
import './hero.css'

export default function Hero() {
  const { t } = useTranslation()
  const headline = ['heroTitulo', 'heroLinea', 'heroCierre'].map(key => t(`inicio.${key}`))
  return (
    <section className="home-hero">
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
          <li><FiMapPin />{t('inicio.cerca')}</li>
          <li><FiShield />{t('inicio.verificados')}</li>
          <li><FiUsers />{t('inicio.directo')}</li>
        </ul>
      </div>
    </section>
  )
}
