import { useTranslation } from 'react-i18next';
import { Avatar } from '../../common/Avatar';
import { Rating } from '../../common/Rating';

export default function Opinion({ item }) {
  const { t, i18n } = useTranslation();
  const fecha = new Date(item.fecha);
  const ejemplo = item.comentario?.startsWith('[Demo] ');
  return <>
    <header>
      <Avatar nombre={item.autor || ''} />
      <div>
        <strong>{item.autor}</strong>
        {ejemplo && <small>{t('detalle.ejemplo')}</small>}
        {item.fecha && Number.isFinite(fecha.getTime()) && <time dateTime={item.fecha}>
          {fecha.toLocaleDateString(i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })}
        </time>}
      </div>
      {item.calificacion != null && <Rating valor={item.calificacion} estrellas className="ml-auto text-sm" />}
    </header>
    {item.comentario && <p>{ejemplo ? item.comentario.slice(7) : item.comentario}</p>}
  </>;
}
