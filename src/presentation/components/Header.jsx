import ModalLogin from './ModalLogin'
import ModalRegister from './ModalRegister'
import { Link, useLocation } from 'react-router-dom'
import { IconLogo } from '@/presentation/assets/icons/icon-logo'
import { useState } from 'react'
import { useModal } from '@/presentation/hooks/useModal'
import { useAuth } from '@/presentation/contexts/AuthContext'
import { useTranslation } from 'react-i18next'
import { HeaderNavSkeleton } from '@/presentation/components/common/skeleton';
import { Avatar } from '@/presentation/components/common/Avatar';
import { CAPAS } from '@/shared/capas';

const LINKS = [
  { clave: 'home', href: '/home', label: 'home' },
  { clave: 'cuartos', href: '/room', label: 'cuarto' },
  { clave: 'nosotros', href: import.meta.env.DEV ? '/nosotros' : '/contact', label: 'nosotros' },
  { clave: 'favoritos', href: '/favorite', label: 'favoritos' },
]

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const loginModal = useModal()
  const registerModal = useModal()
  const { user, isAuthenticated, loading, logout } = useAuth()
  const { t } = useTranslation()

  const userName = user?.nombre?.trim() || 'Usuario'
  const userSurname = user?.apellido_pa || ''

  if (loading) {
    return (
      <header className={`mt-4 px-4 md:px-4 lg:px-8 sticky top-4 ${CAPAS.cabecera}`}>
        <div className="flex justify-between md:justify-between items-center px-5 xl:px-16 py-2 rounded-full border border-white/50 bg-white/60 shadow-sm backdrop-blur-xl">
          <div className="flex flex-wrap items-center">
            <IconLogo className="w-8 h-8 md:w-10 md:h-10" />
            <p className="text-2xl md:text-3xl font-medium font-[KadwaR]">Stay</p>
          </div>
          <HeaderNavSkeleton />
        </div>
      </header>
    )
  }

  return (
    <header className={`mt-4 px-4 md:px-4 lg:px-8 sticky top-4 ${CAPAS.cabecera}`}>
      <div className="flex justify-between md:justify-between items-center px-5 xl:px-16 py-2 rounded-full border border-white/50 bg-white/60 shadow-sm backdrop-blur-xl">
        <div className="flex flex-wrap items-center">
          <IconLogo className="w-8 h-8 md:w-10 md:h-10" />
          <p className="text-2xl md:text-3xl font-medium font-[KadwaR]">Stay</p>
        </div>

        <button
          className="lg:hidden"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        <nav className="hidden lg:flex gap-2 px-1 py-1 rounded-3xl bg-secondary">
          {LINKS.map(({ clave, label, href }) => (
            <Link
              to={href}
              aria-label={label}
              key={`header-${clave}-1`}
              className={`px-2 xl:px-4 py-1 rounded-2xl ${pathname === href
                  ? 'text-black bg-white'
                  : 'text-white transition-colors duration-200 hover:text-black hover:bg-white active:scale-95'
                }`}
            >
              {t(`cabecera.${clave}`)}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex gap-4 items-center">
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 hover:text-secondary group"
                aria-haspopup="true"
                aria-expanded={isUserMenuOpen}
                aria-controls="user-menu"
              >
                <span className="font-medium">
                  {userName} {userSurname}
                </span>
                <Avatar
                  nombre={user?.nombre}
                  apellido={user?.apellido_pa}
                  correo={user?.correo_electronico || user?.correo}
                  foto={user?.foto || user?.google_foto}
                  tamano="sm"
                />
              </button>

              {isUserMenuOpen && (
                <div
                  id="user-menu"
                  className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 border border-gray-100 z-50"
                  role="menu"
                  aria-label={t('cabecera.menuUsuario')}
                >
                  <Link
                    to="/profile"
                    className="block px-4 py-2 hover:bg-gray-50 transition-colors"
                    onClick={() => setIsUserMenuOpen(false)}
                    role="menuitem"
                  >
                    {t('cabecera.miPerfil')}
                  </Link>

                  {user?.rol_id === 2 && (
                    <Link
                      to="/IMS"
                      className="block px-4 py-2 hover:bg-gray-50 transition-colors"
                      onClick={() => setIsUserMenuOpen(false)}
                      role="menuitem"
                    >
                      IMS
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      logout()
                      setIsUserMenuOpen(false)
                    }}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors text-red-600"
                    role="menuitem"
                  >
                    {t('cabecera.cerrarSesion')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button onClick={loginModal.openModal} className="hover:text-secondary">
                {t('cabecera.iniciarSesion')}
              </button>
              <button
                onClick={registerModal.openModal}
                className="border border-secondary rounded-xl px-3 py-1 hover:bg-secondary hover:text-white transition-colors"
              >
                {t('cabecera.registrate')}
              </button>
            </>
          )}
        </div>
      </div>

      {isMenuOpen && (
        <div className="lg:hidden mt-4 pb-4">
          <nav className="flex flex-col gap-4 bg-white rounded-xl p-4">
            {LINKS.map(({ clave, label, href }) => (
              <Link
                to={href}
                aria-label={label}
                key={`header-${clave}-2`}
                className={`text-secondary px-2 py-1 ${pathname === href ? 'underline font-medium' : 'hover:underline'}`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t(`cabecera.${clave}`)}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-3 mt-4 items-center">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="w-full text-center py-2 hover:text-secondary"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {t('cabecera.miPerfil')}
                </Link>

                {/* Mostrar IMS solo si rol_id es 2 en mobile */}
                {user?.rol_id === 2 && (
                  <Link
                    to="/IMS"
                    className="w-full text-center py-2 hover:text-secondary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    IMS
                  </Link>
                )}

                <button
                  onClick={() => {
                    logout()
                    setIsMenuOpen(false)
                  }}
                  className="w-full text-center py-2 text-red-600 hover:text-red-700"
                >
                  {t('cabecera.cerrarSesion')}
                </button>
              </>
            ) : (
              <>
                <button onClick={loginModal.openModal} className="w-full text-center hover:text-secondary">
                  {t('cabecera.iniciarSesion')}
                </button>
                <button
                  onClick={registerModal.openModal}
                  className="w-full border border-secondary rounded-xl px-3 py-1 hover:bg-secondary hover:text-white transition-colors"
                >
                  {t('cabecera.registrate')}
                </button>
              </>
            )}
          </div>
        </div>
      )}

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
    </header>
  )
}
