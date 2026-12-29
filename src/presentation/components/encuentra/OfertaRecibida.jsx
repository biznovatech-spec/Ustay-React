import { useTranslation } from 'react-i18next';
import { Avatar } from '@/presentation/components/common/Avatar';
import { Button } from '@/presentation/components/common/Button';
import { regionActiva } from '@/i18n';
import { distancia, importe } from '@/shared/busqueda';
import { traducirPeriodo, traducirTipo } from '@/shared/catalogo';
import { haceCuanto } from '@/shared/fechas';
import { fotoPublica } from '@/shared/fotos';
import { rutaCuarto } from '@/shared/rutasCuarto';

const conPeriodo = ({ precio, moneda, periodo }) =>
  [importe(precio, moneda), traducirPeriodo(periodo)].filter(Boolean).join(' / ');

// la oferta se lee como se envio; debajo, si su cuarto sigue disponible y a que precio
export default function OfertaRecibida({ oferta, sede, onConversar, ocupado }) {
  const { t } = useTranslation();
  const partner = [oferta.partner_nombre, oferta.partner_apellido].filter(Boolean).join(' ');
  const idMotivo = `oferta-${oferta.oferta_id}-motivo`;
  const estado = oferta.disponible ? 'disponible' : oferta.motivo === 'reservado_por_ti' ? 'tuya' : 'fuera';

  return (
    <article className="encuentra-oferta" data-estado={estado}>
      <img src={fotoPublica(oferta.foto, oferta.cuarto_id)} alt="" loading="lazy" />
      <div className="encuentra-oferta-datos">
        <h3>{oferta.cuarto_nombre}</h3>
        <p className="encuentra-precio">{conPeriodo(oferta)}</p>
        {oferta.precio_cambio && <p className="encuentra-cambio">{t('encuentra.oferta.precioHoy', { precio: conPeriodo(oferta.publicado) })}</p>}
        <p className="encuentra-meta">
          {[traducirTipo(oferta.tipo_cuarto), oferta.zona, t('encuentra.oferta.distancia', { distancia: distancia(oferta.metros), sede })]
            .filter(Boolean).join(' · ')}
        </p>
        <p className="encuentra-partner">
          <Avatar nombre={oferta.partner_nombre || ''} apellido={oferta.partner_apellido || ''} foto={oferta.partner_foto} tamano="sm" />
          <span>{partner}{oferta.fecha_oferta && <small><time dateTime={oferta.fecha_oferta}>
            {t('confianza.enviada', { cuando: haceCuanto(oferta.fecha_oferta, regionActiva()) })}
          </time></small>}</span>
        </p>
        {oferta.mensaje && <blockquote>{oferta.mensaje}</blockquote>}
        {!oferta.disponible && <p id={idMotivo} className="encuentra-motivo">{t(`encuentra.motivo.${oferta.motivo}`)}</p>}
        <div className="encuentra-acciones">
          {oferta.disponible || !oferta.conversacion_id ? (
            <Button size="sm" onClick={() => onConversar(oferta.cuarto_id, oferta.oferta_id)} busy={ocupado} disabled={!oferta.disponible}
              aria-describedby={oferta.disponible ? undefined : idMotivo}>
              {t('encuentra.oferta.conversar')}
            </Button>
          ) : (
            // el hilo se conserva aunque el cuarto ya no se pueda reservar
            <Button size="sm" variant="outline" onClick={() => onConversar(oferta.cuarto_id, oferta.oferta_id)} busy={ocupado}>
              {t('encuentra.oferta.verConversacion')}
            </Button>
          )}
          {oferta.disponible && <Button size="sm" variant="outline" to={rutaCuarto(oferta)}>{t('encuentra.oferta.ficha')}</Button>}
        </div>
      </div>
    </article>
  );
}
