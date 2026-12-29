import Avisos from '@/presentation/components/pagos/Avisos';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FiArrowUpRight, FiAward, FiClipboard, FiClock, FiCreditCard, FiFileText, FiFlag, FiHeadphones, FiHome, FiList, FiLogOut,
  FiMail, FiMenu, FiMessageSquare, FiPercent, FiPieChart, FiSearch, FiStar, FiTrendingUp, FiUser, FiUsers, FiX, FiZap, FiKey
} from 'react-icons/fi';
import {
  IconoCasa, IconoCuarto, IconoEncuentra, IconoMinidepa, IconoTodos, IconoUniversidad, IconoAcuerdo,
} from '@/presentation/assets/icons/marca';
import { useChat } from '@/presentation/contexts/ChatContext';
import { IconLogo } from '@/presentation/assets/icons/icon-logo';
import { Avatar } from '@/presentation/components/common/Avatar';
import { useAuth } from '@/presentation/contexts/AuthContext';
import cohete from '../cohete.webp';
import '../ims.css';
import { tp } from '@/i18n/panel';

const DEL_PARTNER = [
  ['/IMS/dashboard', 'Inicio'],
  ['/IMS/property', 'Propiedades'],
  ['/IMS/room', 'Cuartos'],
  ['/IMS/encuentra', 'Solicitudes'],
  ['/IMS/premium', 'Premium'],
  ['/IMS/promotion', 'Promociones'],
  ['/IMS/support', 'Soporte'],
];


const iconos = {
  dashboard: FiHome, property: IconoCasa, room: IconoCuarto, encuentra: IconoEncuentra, promotion: FiZap,
  support: FiHeadphones, resumen: FiPieChart, partners: FiUsers, solicitudes: FiClipboard, propiedades: IconoMinidepa,
  anuncios: FiZap, puntos: FiAward, reportes: FiFlag, pendientes: FiClipboard, historial: FiClock,
  recargas: FiCreditCard, comisiones: FiPercent, reclamaciones: FiMessageSquare, auditoria: FiList,
  crecimiento: FiTrendingUp, universidades: IconoUniversidad, usuarios: FiUser, reservas: IconoAcuerdo,
  testimonios: FiStar, legales: FiFileText, premium: FiKey,
};

const normalizar = texto => texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const PARTNER = 'Partner';

export default function ImsHeader({ rol = PARTNER, inicio = '/IMS/dashboard', enlaces = DEL_PARTNER }) {
  const { user, logout } = useAuth();
  const { abierto, setAbierto, sinLeer } = useChat();
  const { pathname } = useLocation();
  const navegar = useNavigate();
  const [menu, abrir] = useState(null);
  const [texto, escribir] = useState('');
  const barra = useRef(null);
  const perfil = useRef(null);
  const lateral = useRef(null);
  const buscar = useRef(null);
  const resultados = enlaces.filter(([, titulo]) => normalizar(tp(titulo)).includes(normalizar(texto)));

  useEffect(() => {
    if (!menu) return;
    function fuera(evento) {
      if (!barra.current?.contains(evento.target)) abrir(null);
    }
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('focusin', fuera);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      document.removeEventListener('focusin', fuera);
    };
  }, [menu]);

  function cerrar() {
    abrir(null);
    escribir('');
  }

  function escapar(evento) {
    if (evento.key !== 'Escape' || !menu) return;
    evento.preventDefault();
    const origen = { perfil, lateral, buscar }[menu];
    origen.current.focus();
    cerrar();
  }

  return (
    <header className="ims-barra" ref={barra} onKeyDown={escapar}>
      <Link to={inicio} className="ims-barra-marca" onClick={cerrar}>
        <IconLogo className="ims-barra-logo" color="var(--tinta)" /> {tp('Viveaca')}
      </Link>
      <button type="button" ref={lateral} className="ims-hamburguesa" aria-expanded={menu === 'lateral'}
        aria-label={menu === 'lateral' ? tp('Cerrar menú') : tp('Abrir menú')}
        onClick={() => abrir(menu === 'lateral' ? null : 'lateral')}>
        {menu === 'lateral' ? <FiX /> : <FiMenu />}
      </button>
      <nav className={'ims-lateral' + (menu === 'lateral' ? ' ims-abierto' : '')} aria-label={tp('Secciones del panel')}>
        {enlaces.map(([ruta, titulo, grupo], i) => {
          const Icono = iconos[ruta.split('/').pop()] || IconoTodos;
          return <Fragment key={ruta}>
          {grupo && grupo !== enlaces[i - 1]?.[2] && <p>{tp(grupo)}</p>}
          <NavLink to={ruta} onClick={cerrar}
            className={({ isActive }) => isActive || (pathname === '/IMS' && ruta === inicio) ? 'ims-activo' : undefined}>
            <Icono aria-hidden />{tp(titulo)}
          </NavLink>
          </Fragment>;
        })}
        {enlaces === DEL_PARTNER && <Link to="/IMS/promotion" className="ims-impulso" onClick={cerrar}>
          <strong>{tp('Destaca tu anuncio')}</strong>
          <img src={cohete} alt="" />
          <span>{tp('Ver planes')} <FiArrowUpRight /></span>
        </Link>}
      </nav>
      <div className="ims-saludo">
        <strong>{user?.nombre?.trim().split(/\s+/)[0] ?? tp('Tu cuenta')}</strong>
        <span>{tp(rol)}</span>
      </div>
      <form className="ims-buscar" role="search" onSubmit={evento => {
        evento.preventDefault();
        if (resultados.length && texto.trim()) {
          navegar(resultados[0][0]);
          cerrar();
        }
      }}>
        <FiSearch aria-hidden />
        <input type="search" aria-label={tp('Buscar sección')} placeholder={tp('Buscar sección')} ref={buscar}
          value={texto} onFocus={() => abrir('buscar')} onClick={() => abrir('buscar')}
          onChange={evento => { escribir(evento.target.value); abrir('buscar'); }} />
        {menu === 'buscar' && texto.trim() && <div className="ims-desplegable">
          {resultados.map(([ruta, titulo]) => <Link key={ruta} to={ruta} onClick={cerrar}>{tp(titulo)}</Link>)}
          {!resultados.length && <p role="status">{tp('Sin resultados')}</p>}
        </div>}
      </form>
      {(user?.usuario_id || user?.id) && [1,2,3].includes(user.rol_id) && <Avisos key={user.usuario_id || user.id} />}
      <button type="button" className="ims-correo" data-abre-mensajes aria-label={tp('Mensajes')} aria-expanded={abierto}
        onClick={() => { cerrar(); setAbierto(!abierto); }}>
        <FiMail aria-hidden />
        {sinLeer > 0 && <span>{sinLeer}</span>}
      </button>
      <div className="ims-cuenta">
        <button type="button" ref={perfil} aria-label={tp('Menú de perfil')} aria-expanded={menu === 'perfil'}
          onClick={() => abrir(menu === 'perfil' ? null : 'perfil')}>
          <Avatar nombre={user?.nombre || ''} apellido={user?.apellido_pa || ''} foto={user?.foto || user?.google_foto} />
        </button>
        {menu === 'perfil' && <div className="ims-desplegable">
          <Link to="/profile/information" onClick={cerrar}><FiUser />{tp('Mi perfil')}</Link>
          <Link to="/home" onClick={cerrar}><FiArrowUpRight />{tp('Volver a la web')}</Link>
          <button type="button" onClick={logout}><FiLogOut />{tp('Cerrar sesión')}</button>
        </div>}
      </div>
    </header>
  );
}
