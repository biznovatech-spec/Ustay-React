import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowRight } from 'react-icons/fi';
import { universidades } from '@/infrastructure/services/geo.service';
import { Button } from '@/presentation/components/common/Button';
import CanalesContacto from '@/presentation/components/publico/CanalesContacto';
import { useArriba } from '@/presentation/hooks/useArriba';
import '@/presentation/components/publico/pagina.css';
import './nosotros.css';

const PASOS = ['identidad', 'casa', 'catalogo', 'cambios'];

export default function Nosotros() {
  const { t } = useTranslation();
  const [lista, setLista] = useState([]);
  useArriba();

  // solo las que tienen cuartos cerca; si no se pueden leer, la seccion no aparece
  useEffect(() => {
    universidades(true).then((datos) => setLista(datos?.universidades ?? [])).catch(() => setLista([]));
  }, []);

  return (
    <main className="pagina nosotros">
      <section className="nosotros-inicio">
        <div>
          <h1>{t('nosotros.titulo')}</h1>
          <p className="pagina-intro">{t('nosotros.intro')}</p>
          <div className="pagina-acciones">
            <Button size="lg" to="/room">{t('nosotros.explorar')}</Button>
            <Button size="lg" variant="outline" to="/ascendPartner">{t('nosotros.publicar')}</Button>
          </div>
        </div>
        <img src="/home/study.webp" alt={t('nosotros.foto')} width="760" height="504" />
      </section>

      <section className="pagina-tramo" aria-labelledby="nosotros-revision">
        <h2 id="nosotros-revision">{t('nosotros.revision')}</h2>
        <ol className="nosotros-pasos">
          {PASOS.map((paso) => (
            <li key={paso}>
              <h3>{t(`nosotros.pasos.${paso}.titulo`)}</h3>
              <p>{t(`nosotros.pasos.${paso}.texto`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <figure className="nosotros-visita">
        <img src="/home/partner.webp" alt={t('nosotros.fotoLlave')} width="1923" height="818" loading="lazy" />
        <figcaption>{t('nosotros.revisionNota')}</figcaption>
      </figure>

      {lista.length > 0 && (
        <section className="pagina-tramo" aria-labelledby="nosotros-sedes">
          <div>
            <h2 id="nosotros-sedes">{t('nosotros.sedes')}</h2>
            <p className="pagina-nota">{t('nosotros.sedesNota')}</p>
          </div>
          <ul className="nosotros-sedes">
            {lista.map(({ universidad_id: id, nombre, sedes }) => (
              <li key={id}>
                <h3>{nombre}</h3>
                <p>
                  {sedes.map((sede) => (
                    <Link key={sede.sede_id} className="pagina-enlace" to={'/room?sede=' + sede.sede_id}>
                      {sede.nombre}<FiArrowRight aria-hidden />
                    </Link>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="pagina-tramo" aria-labelledby="nosotros-contacto">
        <div>
          <h2 id="nosotros-contacto">{t('nosotros.contacto')}</h2>
          <p className="pagina-nota">{t('nosotros.contactoNota')}</p>
        </div>
        <CanalesContacto />
      </section>
    </main>
  );
}
