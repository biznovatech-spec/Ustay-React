import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { tp } from '@/i18n/panel';

const Accion = ({ aviso, children, ...props }) => aviso.ruta
  ? <Link to={aviso.ruta} {...props}>{children}</Link>
  : <button type="button" onClick={aviso.hacer} {...props}>{children}</button>;

// un solo recado manda y lleva el boton; el resto queda debajo, a un toque
export default function Bienvenida({ avisos, cargando, texto }) {
  const nombre = useAuth().user?.nombre?.trim().split(/\s+/)[0];
  const [principal, ...otros] = cargando || texto ? [] : avisos;
  return <header className="inicio-saludo" aria-busy={cargando || undefined}>
    <h1>{nombre ? tp('Hola, {{nombre}}', { nombre }) : tp('Hola')}</h1>
    <p role="status">{texto ?? (cargando ? tp('Revisando si alguien te espera…') : principal?.texto ?? tp('Todo está al día.'))}</p>
    {principal && <Accion aviso={principal} className="ui-button" data-variant={principal.fallo ? 'outline' : undefined}>{principal.accion}</Accion>}
    {otros.length > 0 && <ul aria-label={tp('También te espera')}>{otros.map(aviso => <li key={aviso.id}>
      <Accion aviso={aviso} aria-label={aviso.texto + ' ' + aviso.accion}>{aviso.texto}<FiChevronRight aria-hidden="true" /></Accion>
    </li>)}</ul>}
  </header>;
}
