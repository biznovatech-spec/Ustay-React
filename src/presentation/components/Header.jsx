import { Button } from '@/presentation/components/common/Button'
import ModalLogin from './ModalLogin'
import ModalRegister from './ModalRegister'
import { Link, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { FiMenu, FiX, FiHeart } from 'react-icons/fi'
import { IconLogo } from '@/presentation/assets/icons/icon-logo'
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
  const { pathname, hash } = useLocation()
  const loginModal = useModal()
  const registerModal = useModal()
  const { user, isAuthenticated, logout } = useAuth()
  const { t } = useTranslation()
  const home = pathname === '/home'
  const exploring = /^\/room\/?$/.test(pathname)
  const headerRef = useRef(null)

  useEffect(() => {
    if (!home && !exploring) return
    const hero = document.querySelector(exploring ? '.explore-banner' : '.home-hero')
    const header = headerRef.current
    if (!hero || !header) return
    const desk = home ? document.querySelector('.stay-choice') : null
    const darkSurfaces = [...document.querySelectorAll('.stay-map, footer')]
    const targets = [...header.querySelectorAll('.stay-logo, .stay-toggle, nav a, .stay-account > a, .stay-account > button')]
    const image = new Image()
    const canvas = document.createElement('canvas')
    canvas.width = 96
    canvas.height = 48
    const context = canvas.getContext('2d')
    let deskPixels
    const contains = (bounds, x, y) =>
      bounds && x >= bounds.left && x < bounds.right && y >= bounds.top && y < bounds.bottom

    function darkDeskAt(x, y, bounds) {
      const width = document.documentElement.clientWidth
      if (!deskPixels) return x < width * .62
      const scale = Math.max(width / image.naturalWidth, bounds.height / image.naturalHeight)
      const paintedWidth = scale * image.naturalWidth
      const paintedHeight = scale * image.naturalHeight
      const style = getComputedStyle(desk, '::before')
      const positions = style.backgroundPosition.split(',')
      const leftAligned = positions.at(-1).trim().startsWith('0%')
      const imageX = (x + (leftAligned ? 0 : (paintedWidth - width) / 2)) / paintedWidth
      const imageY = (y - bounds.top + (paintedHeight - bounds.height) / 2) / paintedHeight
      const column = Math.max(0, Math.min(95, Math.floor(imageX * 96)))
      const row = Math.max(0, Math.min(47, Math.floor(imageY * 48)))
      const offset = 4 * (row * 96 + column)
      const [r, g, b] = deskPixels.subarray(offset, offset + 3)
      const shade = x / width < .28 ? .63 : x / width < .68 ? .8 : 1
      const linear = value => ((value * shade / 255 + .055) / 1.055) ** 2.4
      return .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b) < .22
    }

    let frame = 0
    const update = () => {
      frame = 0
      const { top, height } = header.getBoundingClientRect()
      const heroBottom = hero.getBoundingClientRect().bottom
      // Retira el tinte antes de que el borde del hero cruce la barra.
      const tint = Math.min(1, Math.max(0, (heroBottom - top - height) / (height * .75)))
      header.style.setProperty('--header-tint', String(tint))
      const deskBounds = desk?.getBoundingClientRect()
      const darkBounds = darkSurfaces.map(surface => surface.getBoundingClientRect())
      for (const target of targets) {
        const bounds = target.getBoundingClientRect()
        const x = bounds.left + bounds.width / 2
        const y = bounds.top + bounds.height / 2
        const overDesk = deskBounds && y >= deskBounds.top && y < deskBounds.bottom
        const dark = y < heroBottom || darkBounds.some(rect => contains(rect, x, y)) ||
          (overDesk && darkDeskAt(x, y, deskBounds))
        target.toggleAttribute('data-dark-ink', !dark)
      }
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    if (desk && context) {
      image.onload = () => {
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        deskPixels = context.getImageData(0, 0, canvas.width, canvas.height).data
        schedule()
      }
      image.src = '/home/desk.webp'
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      image.onload = null
      header.style.removeProperty('--header-tint')
      for (const target of targets) target.removeAttribute('data-dark-ink')
    }
  }, [home, exploring, open, isAuthenticated])

  useEffect(() => {
    if (!home) return
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [home, hash])

  return (
    <>
      <header
        ref={headerRef}
        className={`stay-header ${CAPAS.cabecera} ${home ? 'on-home' : exploring ? 'on-explore' : ''}`}
        onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
      >
        <div className="stay-bar">
          <Link id="page-start" to="/home" className="stay-logo" onClick={() => { setOpen(false); window.scrollTo(0, 0) }}>
            <IconLogo full />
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
                  <Button variant="outline" size="sm" inverse onClick={loginModal.openModal}>{t('cabecera.iniciarSesion')}</Button>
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
