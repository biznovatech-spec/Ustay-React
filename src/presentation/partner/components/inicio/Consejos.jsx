import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { fotoPublica } from '@/shared/fotos';
import { consejosDe } from '../../consejos';
import { tp } from '@/i18n/panel';

// solo aparece cuando hay algo que mejorar
export default function Consejos({ cuartos, chats }) {
  const consejos = consejosDe(cuartos, chats);
  if (!consejos.length) return null;
  const foto = id => fotoPublica(cuartos.find(c => c.cuarto_id === id)?.foto, id);
  return <section className="inicio-seccion">
    <h2>{tp('Para mejorar')}</h2>
    <ul className="inicio-consejos">{consejos.map(({ id, titulo, texto }) => <li key={id}>
      <Link to={'/IMS/room/' + id}>
        <img src={foto(id)} alt="" loading="lazy" />
        <span><strong>{titulo}</strong>{texto}</span><FiChevronRight aria-hidden="true" />
      </Link>
    </li>)}</ul>
  </section>;
}
