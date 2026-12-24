import Avisos from '@/presentation/components/pagos/Avisos';
import { Button } from '@/presentation/components/common/Button'
import ModalLogin from './ModalLogin'
import './hero.css'
import { Link, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FiCheck, FiChevronDown, FiGlobe, FiGrid, FiHeart, FiLogOut, FiMenu, FiSearch, FiUser, FiX } from 'react-icons/fi'
import { IconLogo } from '@/presentation/assets/icons/icon-logo'
import { useModal } from '@/presentation/hooks/useModal'
import { useAuth } from '@/presentation/contexts/AuthContext'
import { useTranslation } from 'react-i18next'
import { IDIOMAS, cambiarIdioma } from '@/i18n'
import { Avatar } from '@/presentation/components/common/Avatar'
import { CAPAS } from '@/shared/capas'
import { ROLES } from '@/shared/roles'

const links = [
  ['home', '/home'],
  ['cuartos', '/room'],
  ['propietarios', '/ascendPartner'],
  ['nosotros', '/nosotros'],
  ['ayuda', '/help'],
]

export default function Header() {
  const [open, setOpen] = useState(false)
  // 'idioma', 'perfil' o null: solo un desplegable abierto a la vez
  const [menu, setMenu] = useState(null)
  const idiomaRef = useRef(null)
  const { pathname, hash } = useLocation()
  const loginModal = useModal()
  const { user, isAuthenticated, logout } = useAuth()
  const { t, i18n } = useTranslation()
  const idioma = IDIOMAS.find(({ codigo }) => codigo === i18n.resolvedLanguage) ?? IDIOMAS[0]
  const alternar = nombre => setMenu(menu === nombre ? null : nombre)
  const home = pathname === '/home'
  const partner = /^\/ascendPartner\/?$/.test(pathname)
  const exploring = /^\/room\/?$/.test(pathname)
  const headerRef = useRef(null)

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header || !document.elementsFromPoint) return
    const desk = home ? document.querySelector('.stay-choice') : null
    const samples = new WeakMap()
    const targets = [...header.querySelectorAll('.stay-logo, .stay-toggle, nav a, .stay-account > a, .stay-login, .stay-name, .stay-language-toggle')]
    const image = new Image()
    const canvas = document.createElement('canvas')
    canvas.width = 96
    canvas.height = 48
    const context = canvas.getContext('2d')
    let deskPixels
    // Cachear una miniatura por foto evita leer el canvas en cada scroll.
    function photoDark(img, x, y) {
      if (!img.naturalWidth) return false
      let sample = samples.get(img)
      if (!sample || sample.src !== img.currentSrc) {
        sample = { src: img.currentSrc }
        samples.set(img, sample)
        const thumb = document.createElement('canvas')
        thumb.width = thumb.height = 64
        const ctx = thumb.getContext('2d')
        if (!ctx) return true
        ctx.drawImage(img, 0, 0, 64, 64)
        try {
          sample.pixels = ctx.getImageData(0, 0, 64, 64).data
        } catch {
          // Fotos externas sin permiso CORS.
          return true
        }
      }
      if (!sample.pixels) return true
      const rect = img.getBoundingClientRect()
      const style = getComputedStyle(img)
      const scale = Math.max(rect.width / img.naturalWidth, rect.height / img.naturalHeight)
      const cover = style.objectFit === 'cover'
      const w = cover ? img.naturalWidth * scale : rect.width
      const h = cover ? img.naturalHeight * scale : rect.height
      const [px, py] = style.objectPosition.split(' ').map(v => parseFloat(v) / 100)
      const index = n => Math.max(0, Math.min(63, Math.floor(n * 64)))
      const col = index((x - rect.left + (w - rect.width) * px) / w)
      const row = index((y - rect.top + (h - rect.height) * py) / h)
      const offset = 4 * (row * 64 + col)
      const [r, g, b] = sample.pixels.subarray(offset, offset + 3)
      const depth = Math.max(0, (y - rect.top) / rect.height - .45) / .55
      const shade = img.closest('.room-cover') ? 1 - .75 * depth : 1
      return isDark(r * shade, g * shade, b * shade)
    }

    function isDark(r, g, b) {
      const linear = v => ((v / 255 + .055) / 1.055) ** 2.4
      return .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b) < .2
    }

    function darkBehind(x, y) {
      for (const el of document.elementsFromPoint(x, y)) {
        if (header.contains(el)) continue
        if (el instanceof HTMLImageElement) return photoDark(el, x, y)
        if (el.matches('.stay-map, footer')) return true
        const style = getComputedStyle(el)
        if (style.backgroundImage.includes('url(')) return true
        const rgba = style.backgroundColor.match(/[\d.]+/g)?.map(Number)
        if (rgba && (rgba[3] ?? 1) > .55) return isDark(...rgba)
      }
      return false
    }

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
    let scrollTimer = null
    const update = () => {
      frame = 0
      // La transición tiene fondo blanco. Ignorar la foto y el scroll provisional.
      if (document.querySelector('[data-room-flight]')) {
        header.style.setProperty('--header-tint', '0')
        for (const target of targets) target.toggleAttribute('data-dark-ink', true)
        return
      }
      const { top, height } = header.getBoundingClientRect()
      const heroBottom = document.querySelector('.home-hero, .explore-banner, .partner-hero')?.getBoundingClientRect().bottom ?? 0
      // Retira el tinte antes de que el borde del hero cruce la barra.
      const tint = Math.min(1, Math.max(0, (heroBottom - top - height) / (Math.max(1, height * .75))))
      header.style.setProperty('--header-tint', String(tint))
      // El degradado sigue al hero, pero la tinta espera a que termine el scroll.
      if (scrollTimer !== null) return
      const deskBounds = desk?.getBoundingClientRect()
      const mobile = getComputedStyle(header.querySelector('.stay-links')).position === 'absolute'
      for (const target of targets) {
        if (!target.getClientRects().length) continue
        const bounds = target.getBoundingClientRect()
        const x = bounds.left + bounds.width / 2
        const y = bounds.top + bounds.height / 2
        const overDesk = deskBounds && y >= deskBounds.top && y < deskBounds.bottom
        const menu = mobile && target.closest('.stay-links')
        const dark = !menu && (y < heroBottom ||
          (overDesk ? darkDeskAt(x, y, deskBounds) : darkBehind(x, y)))
        target.toggleAttribute('data-dark-ink', !dark)
      }
      header.setAttribute('data-ink-ready', '')
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    const onScroll = () => {
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        scrollTimer = null
        schedule()
      }, 180)
      schedule()
    }
    const onTransitionEnd = event => {
      if (!header.contains(event.target)) schedule()
    }
    if (desk && context) {
      image.onload = () => {
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        deskPixels = context.getImageData(0, 0, canvas.width, canvas.height).data
        schedule()
      }
      image.src = '/home/desk.webp'
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    for (const target of targets) observer.observe(target)
    document.addEventListener('load', schedule, true)
    document.addEventListener('transitionend', onTransitionEnd, true)
    // La ficha restaura el scroll en su propio layout effect, después del header.
    document.addEventListener('room-flight-end', schedule)
    schedule()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      document.removeEventListener('room-flight-end', schedule)
      document.removeEventListener('load', schedule, true)
      document.removeEventListener('transitionend', onTransitionEnd, true)
      window.clearTimeout(scrollTimer)
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', schedule)
      image.onload = null
    }
  }, [home, pathname, open, isAuthenticated])

  useEffect(() => {
    if (!home) return
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [home, hash])

  return (
    <>
      <header
        ref={headerRef}
        className={`stay-header ${CAPAS.cabecera} ${home ? 'on-home' : exploring || partner ? 'on-explore' : ''}`}
        onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); setMenu(null) } }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setMenu(null) } }}
      >
        <div className="stay-header-blur" aria-hidden="true">
          <span /><span /><span /><span />
        </div>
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
              <div className="stay-language" onClick={event => event.stopPropagation()}>
                <button ref={idiomaRef} type="button" className="stay-language-toggle" aria-expanded={menu === 'idioma'}
                  aria-label={`${t('idioma.titulo')}: ${idioma.nombre} (${idioma.codigo.toUpperCase()})`}
                  onClick={() => alternar('idioma')}>
                  <FiGlobe aria-hidden="true" />
                  {idioma.codigo.toUpperCase()}
                  <FiChevronDown aria-hidden="true" />
                </button>
                {menu === 'idioma' && (
                  <div className="stay-dropdown">
                    {IDIOMAS.map(({ codigo, nombre }) => (
                      <button key={codigo} type="button" lang={codigo} className="stay-language-option"
                        aria-pressed={codigo === idioma.codigo}
                        onClick={() => { cambiarIdioma(codigo); idiomaRef.current.focus(); setMenu(null) }}>
                        {nombre}
                        {codigo === idioma.codigo && <FiCheck aria-hidden="true" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="stay-account">
                {isAuthenticated ? (
                  <>
                  {(user?.usuario_id || user?.id) && [1,2,3].includes(user.rol_id) && <Avisos key={user.usuario_id || user.id} />}
                  <button className="stay-profile" aria-expanded={menu === 'perfil'}
                      onClick={event => { event.stopPropagation(); alternar('perfil') }}>
                      <span className="stay-name">{user.nombre}</span>
                      <Avatar nombre={user.nombre} apellido={user.apellido_pa} correo={user.correo_electronico || user.correo}
                        foto={user.foto || user.google_foto} tamano="sm" className="stay-avatar" />
                    </button>
                    {menu === 'perfil' && (
                      <div className="stay-dropdown">
                        <Link to="/profile" onClick={() => { setMenu(null); setOpen(false) }}><FiUser aria-hidden="true" />{t('cabecera.miPerfil')}</Link>
                        <Link to="/favorite" onClick={() => { setMenu(null); setOpen(false) }}><FiHeart aria-hidden="true" />{t('cabecera.favoritos')}</Link>
                        {user.rol_id === ROLES.USUARIO && <Link to="/encuentra-por-mi" onClick={() => { setMenu(null); setOpen(false) }}><FiSearch aria-hidden="true" />{t('encuentra.titulo')}</Link>}
                        {[ROLES.PARTNER, ROLES.ADMINISTRADOR, ROLES.INSPECTOR].includes(user.rol_id) && <Link to="/IMS"><FiGrid aria-hidden="true" />IMS</Link>}
                        <button onClick={logout}><FiLogOut aria-hidden="true" />{t('cabecera.cerrarSesion')}</button>
                      </div>
                    )}
                  </>
                ) : (
                  <Button className="stay-login" variant="outline" size="sm" inverse onClick={loginModal.openModal}>
                    {t('cabecera.iniciarSesion')}
                    <span className="login-spark" aria-hidden="true">
                      <svg width="100%" height="100%" focusable="false">
                        <rect width="100%" height="100%" rx="2" pathLength="100" />
                      </svg>
                      <i /><i /><i /><i /><i />
                    </span>
                  </Button>
                )}
              </div>
          </div>
          </div>
        </div>
      </header>
      <ModalLogin
        isOpen={loginModal.isOpen && !isAuthenticated}
        soloCorreo={partner}
        onClose={loginModal.closeModal}
      />
    </>
  )
}
