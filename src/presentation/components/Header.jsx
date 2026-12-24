import Avisos from '@/presentation/components/pagos/Avisos';
import BotonMensajes from '@/presentation/components/chat/BotonMensajes'
import { Button } from '@/presentation/components/common/Button'
import ModalLogin from './ModalLogin'
import './hero.css'
import { Link, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { FiCheck, FiChevronDown, FiGlobe, FiGrid, FiHeart, FiLogOut, FiMenu, FiUser, FiX } from 'react-icons/fi'
import { IconoEncuentra } from '@/presentation/assets/icons/marca'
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
  // sobre la foto de portada la barra es transparente; al bajar, o sin foto, es solida
  const [bajo, setBajo] = useState(() => window.scrollY > 24)
  const conFoto = home || exploring || partner
  const sobreFoto = conFoto && !bajo

  useEffect(() => {
    const medir = () => setBajo(window.scrollY > 24)
    medir()
    window.addEventListener('scroll', medir, { passive: true })
    return () => window.removeEventListener('scroll', medir)
  }, [pathname])

  useEffect(() => {
    if (!home) return
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [home, hash])

  return (
    <>
      <header
        className={`stay-header ${CAPAS.cabecera} ${home ? 'on-home' : conFoto ? 'on-explore' : ''}`}
        data-sobre-foto={sobreFoto || undefined}
        onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); setMenu(null) } }}
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { setOpen(false); setMenu(null) } }}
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
            </div>
          </div>
          <div className="stay-account">
            {isAuthenticated ? (
              <>
                <BotonMensajes />
                {(user?.usuario_id || user?.id) && [1,2,3].includes(user.rol_id) && <Avisos key={user.usuario_id || user.id} />}
                <button className="stay-profile" aria-label={user.nombre} aria-expanded={menu === 'perfil'}
                  onClick={event => { event.stopPropagation(); alternar('perfil') }}>
                  <span className="stay-name">{user.nombre}</span>
                  <Avatar nombre={user.nombre} apellido={user.apellido_pa} correo={user.correo_electronico || user.correo}
                    foto={user.foto || user.google_foto} tamano="sm" className="stay-avatar" />
                </button>
                {menu === 'perfil' && (
                  <div className="stay-dropdown">
                    <Link to="/profile" onClick={() => { setMenu(null); setOpen(false) }}><FiUser aria-hidden="true" />{t('cabecera.miPerfil')}</Link>
                    <Link to="/favorite" onClick={() => { setMenu(null); setOpen(false) }}><FiHeart aria-hidden="true" />{t('cabecera.favoritos')}</Link>
                    {user.rol_id === ROLES.USUARIO && <Link to="/encuentra-por-mi" onClick={() => { setMenu(null); setOpen(false) }}><IconoEncuentra />{t('encuentra.titulo')}</Link>}
                    {[ROLES.PARTNER, ROLES.ADMINISTRADOR, ROLES.INSPECTOR].includes(user.rol_id) && <Link to="/IMS"><FiGrid aria-hidden="true" />{t('cabecera.miPanel')}</Link>}
                    <button onClick={logout}><FiLogOut aria-hidden="true" />{t('cabecera.cerrarSesion')}</button>
                  </div>
                )}
              </>
            ) : (
              <Button className="stay-login" variant="outline" size="sm" inverse={sobreFoto} onClick={loginModal.openModal}>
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
      </header>
      <ModalLogin
        isOpen={loginModal.isOpen && !isAuthenticated}
        soloCorreo={partner}
        onClose={loginModal.closeModal}
      />
    </>
  )
}
