import { Button } from '@/presentation/components/common/Button'
import ModalLogin from './ModalLogin'
import ModalRegister from './ModalRegister'
import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { FiMenu, FiX, FiHeart } from 'react-icons/fi'
import { RiHomeSmile2Line } from 'react-icons/ri'
import { useModal } from '@/presentation/hooks/useModal'
import { useAuth } from '@/presentation/contexts/AuthContext'
import { useTranslation } from 'react-i18next'
import { Avatar } from '@/presentation/components/common/Avatar'
import { CAPAS } from '@/shared/capas'
import { ROLES } from '@/shared/roles'

const links = [
  ['home', '/home'],
  ['cuartos', '/room'],
  ['propietarios', '/home#propietarios'],
  ['nosotros', '/home#nosotros'],
  ['ayuda', '/help'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const [overHero, setOverHero] = useState(true)
  const { pathname, hash } = useLocation()
  const loginModal = useModal()
  const registerModal = useModal()
  const { user, isAuthenticated, logout } = useAuth()
  const { t } = useTranslation()
  const home = pathname === '/home'

  useEffect(() => {
    if (!home) return
    const hero = document.querySelector('.home-hero')
    if (!hero) return
    const updateHeader = () => {
      setOverHero(hero.getBoundingClientRect().bottom > 72)
    }
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    window.addEventListener('resize', updateHeader)
    return () => {
      window.removeEventListener('scroll', updateHeader)
      window.removeEventListener('resize', updateHeader)
    }
  }, [home])

  useEffect(() => {
    if (!home) return
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [home, hash])

  return (
    <>
      <header
        className={`stay-header ${CAPAS.cabecera} ${home ? 'on-home' : ''} ${home && overHero ? 'over-photo' : ''}`}
        onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
      >
        <div className="stay-bar">
          <Link to="/home" className="stay-logo" onClick={() => { setOpen(false); window.scrollTo(0, 0) }}>
            <RiHomeSmile2Line />UStay
          </Link>
          <button className="stay-toggle" onClick={() => setOpen(!open)} aria-expanded={open}
            aria-label={t(open ? 'cabecera.cerrarMenu' : 'cabecera.abrirMenu')}>
            {open ? <FiX /> : <FiMenu />}
          </button>
          <div className={`stay-links ${open ? 'expanded' : ''}`} onClick={() => setOpen(false)}>
            <nav className="stay-nav-left">
              {links.slice(0, 3).map(([key, href]) => (
                <Link key={key} to={href} aria-current={pathname + hash === href ? 'page' : undefined}>
                  {t(`cabecera.${key}`)}
                </Link>
              ))}
            </nav>
            <div className="stay-right">
              <nav className="stay-nav-right">
                {links.slice(3).map(([key, href]) => (
                  <Link key={key} to={href} aria-current={pathname + hash === href ? 'page' : undefined}>
                    {t(`cabecera.${key}`)}
                  </Link>
                ))}
              </nav>
              <div className="stay-account">
                {isAuthenticated ? (
                  <>
                    <Link to="/favorite" aria-label={t('cabecera.favoritos')}><FiHeart size={21} /></Link>
                    <button className="stay-profile" aria-expanded={open}
                      onClick={event => { event.stopPropagation(); setOpen(!open) }}>
                      {user.nombre}
                      <Avatar nombre={user.nombre} apellido={user.apellido_pa} correo={user.correo_electronico || user.correo}
                        foto={user.foto || user.google_foto} tamano="sm" />
                    </button>
                    {open && (
                      <div className="stay-dropdown">
                        <Link to="/profile">{t('cabecera.miPerfil')}</Link>
                        {[ROLES.PARTNER, ROLES.ADMINISTRADOR, ROLES.INSPECTOR].includes(user.rol_id) && <Link to="/IMS">IMS</Link>}
                        <button onClick={logout}>{t('cabecera.cerrarSesion')}</button>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" inverse={home && overHero} onClick={loginModal.openModal}>{t('cabecera.iniciarSesion')}</Button>
                    <Button variant="outline" size="sm" inverse={home && overHero} onClick={registerModal.openModal}>{t('cabecera.registrate')}</Button>
                  </>
                )}
              </div>
          </div>
          </div>
        </div>
      </header>
      <ModalLogin
        isOpen={loginModal.isOpen && !isAuthenticated}
        onClose={loginModal.closeModal}
        onSwitchToRegister={() => {
          loginModal.closeModal();
          registerModal.openModal();
        }}
      />

      <ModalRegister
        isOpen={registerModal.isOpen}
        onClose={registerModal.closeModal}
        onSwitchToLogin={() => {
          registerModal.closeModal()
          loginModal.openModal()
        }}
      />
    </>
  )
}
