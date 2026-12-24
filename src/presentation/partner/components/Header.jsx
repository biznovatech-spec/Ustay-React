import Avisos from '@/presentation/components/pagos/Avisos';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FiArrowUpRight, FiAward, FiClipboard, FiClock, FiCreditCard, FiFileText, FiFlag, FiHeadphones, FiList, FiLogOut,
  FiMail, FiMenu, FiMessageSquare, FiPercent, FiPieChart, FiSearch, FiStar, FiTrendingUp, FiUser, FiUsers, FiX, FiZap,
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

const DEL_PARTNER = [
  ['/IMS/dashboard', 'Dashboard'],
  ['/IMS/property', 'Propiedad'],
  ['/IMS/room', 'Cuartos'],
  ['/IMS/encuentra', 'Solicitudes'],
  ['/IMS/promotion', 'Promociones'],
  ['/IMS/support', 'Soporte'],
];


const iconos = {
  dashboard: FiPieChart, property: IconoCasa, room: IconoCuarto, encuentra: IconoEncuentra, promotion: FiZap,
  support: FiHeadphones, resumen: FiPieChart, partners: FiUsers, solicitudes: FiClipboard, propiedades: IconoMinidepa,
  anuncios: FiZap, puntos: FiAward, reportes: FiFlag, pendientes: FiClipboard, historial: FiClock,
  recargas: FiCreditCard, comisiones: FiPercent, reclamaciones: FiMessageSquare, auditoria: FiList,
  crecimiento: FiTrendingUp, universidades: IconoUniversidad, usuarios: FiUser, reservas: IconoAcuerdo,
  testimonios: FiStar, legales: FiFileText,
};

const normalizar = texto => texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function ImsHeader({ rol = 'Partner', inicio = '/IMS/dashboard', enlaces = DEL_PARTNER }) {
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
  const resultados = enlaces.filter(([, titulo]) => normalizar(titulo).includes(normalizar(texto)));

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
        <IconLogo className="ims-barra-logo" color="var(--tinta)" /> IMS
      </Link>
      <button type="button" ref={lateral} className="ims-hamburguesa" aria-expanded={menu === 'lateral'}
        aria-label={menu === 'lateral' ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => abrir(menu === 'lateral' ? null : 'lateral')}>
        {menu === 'lateral' ? <FiX /> : <FiMenu />}
      </button>
      <nav className={'ims-lateral' + (menu === 'lateral' ? ' ims-abierto' : '')} aria-label="Navegación del IMS">
        {enlaces.map(([ruta, titulo, grupo], i) => {
          const Icono = iconos[ruta.split('/').pop()] || IconoTodos;
          return <Fragment key={ruta}>
          {grupo && grupo !== enlaces[i - 1]?.[2] && <p>{grupo}</p>}
          <NavLink to={ruta} onClick={cerrar}
            className={({ isActive }) => isActive || (pathname === '/IMS' && ruta === inicio) ? 'ims-activo' : undefined}>
            <Icono aria-hidden />{titulo}
          </NavLink>
          </Fragment>;
        })}
        {enlaces === DEL_PARTNER && <Link to="/IMS/promotion" className="ims-impulso" onClick={cerrar}>
          <strong>Destaca tu anuncio</strong>
          <img src={cohete} alt="" />
          <span>Ver planes <FiArrowUpRight /></span>
        </Link>}
      </nav>
      <div className="ims-saludo">
        <strong>{user?.nombre ? 'Hola, ' + user.nombre.trim().split(/\s+/)[0] : 'Hola'}</strong>
        <span>{rol}</span>
      </div>
      <form className="ims-buscar" role="search" onSubmit={evento => {
        evento.preventDefault();
        if (resultados.length && texto.trim()) {
          navegar(resultados[0][0]);
          cerrar();
        }
      }}>
        <FiSearch aria-hidden />
        <input type="search" aria-label="Buscar sección" placeholder="Buscar sección" ref={buscar}
          value={texto} onFocus={() => abrir('buscar')} onClick={() => abrir('buscar')}
          onChange={evento => { escribir(evento.target.value); abrir('buscar'); }} />
        {menu === 'buscar' && texto.trim() && <div className="ims-desplegable">
          {resultados.map(([ruta, titulo]) => <Link key={ruta} to={ruta} onClick={cerrar}>{titulo}</Link>)}
          {!resultados.length && <p role="status">Sin resultados</p>}
        </div>}
      </form>
      {(user?.usuario_id || user?.id) && [1,2,3].includes(user.rol_id) && <Avisos key={user.usuario_id || user.id} />}
      <button type="button" className="ims-correo" data-abre-mensajes aria-label="Mensajes" aria-expanded={abierto}
        onClick={() => { cerrar(); setAbierto(!abierto); }}>
        <FiMail aria-hidden />
        {sinLeer > 0 && <span>{sinLeer}</span>}
      </button>
      <div className="ims-cuenta">
        <button type="button" ref={perfil} aria-label="Menú de perfil" aria-expanded={menu === 'perfil'}
          onClick={() => abrir(menu === 'perfil' ? null : 'perfil')}>
          <Avatar nombre={user?.nombre || ''} apellido={user?.apellido_pa || ''} foto={user?.foto || user?.google_foto} />
        </button>
        {menu === 'perfil' && <div className="ims-desplegable">
          <Link to="/profile/information" onClick={cerrar}><FiUser />Mi perfil</Link>
          <Link to="/home" onClick={cerrar}><FiArrowUpRight />Salir del IMS</Link>
          <button type="button" onClick={logout}><FiLogOut />Cerrar sesión</button>
        </div>}
      </div>
    </header>
  );
}
