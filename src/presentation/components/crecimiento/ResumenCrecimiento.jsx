import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { obtenerRecorrido, obtenerSedes } from '@/infrastructure/services/crecimiento.service';
import { SkeletonFilas } from '@/presentation/components/common/skeleton';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { diaDePeru, haceDias } from '@/shared/fechas';
import { cuantos, tp } from '@/i18n/panel';

const RUTA = '/IMS/admin/crecimiento';
const DIAS = 30;
const SEDES = 4;
const cifra = valor => new Intl.NumberFormat('es-PE').format(valor ?? 0);
const periodo = () => ({ desde: haceDias(DIAS - 1), hasta: diaDePeru(new Date()) });

function Estado({ consulta }) {
  return consulta.error
    ? <p role="alert">{tp('No se pudo cargar.')} <button type="button" className="underline" onClick={consulta.recargar}>{tp('Reintentar')}</button></p>
    : <SkeletonFilas label={tp('Cargando')} filas={4} alto="h-6" />;
}

const Titulo = ({ children }) => <h2><Link to={RUTA}>{children}<FiChevronRight aria-hidden="true" /></Link></h2>;

// que hicieron con cada cuarto quienes vieron su ficha: la version corta de Crecimiento
export function RecorridoBreve() {
  const { t } = useTranslation();
  const consulta = useConsulta(useCallback(() => obtenerRecorrido(periodo()), []));
  const etapas = consulta.datos?.cohorte?.etapas;
  const vieron = etapas?.find(e => e.etapa === 'vista')?.unicos ?? 0;
  return <section className="ims-bloque ims-recorrido">
    <Titulo>{tp('De la visita a la reserva')}</Titulo>
    {consulta.error || !consulta.datos ? <Estado consulta={consulta} /> : vieron ? <>
      <p>{tp('Qué hizo cada estudiante con cada cuarto que vio en los últimos {{dias}} días. Las visitas recientes aún pueden avanzar.', { dias: DIAS })}</p>
      <ol>{etapas.map(({ etapa, unicos, porcentaje }) => <li key={etapa}>
        <span>{t(`crecimiento.etapa.${etapa}`)}</span>
        <span className="ims-medidor-pista" aria-hidden="true"><span style={{ width: (porcentaje ?? 0) + '%' }} /></span>
        <strong>{cifra(unicos)}</strong>
        <small>{cifra(porcentaje)} %</small>
      </li>)}</ol>
    </> : <p>{tp('Todavía no hay visitas registradas en los últimos {{dias}} días.', { dias: DIAS })}</p>}
  </section>;
}

// sedes con estudiantes que buscan y nadie les ofrecio nada
export function FaltaOferta() {
  const consulta = useConsulta(useCallback(() => obtenerSedes({ ...periodo(), orden: 'sin_oferta', pagina: 1, porPagina: SEDES }), []));
  const sedes = consulta.datos?.sedes?.filter(s => s.demanda.sin_oferta > 0);
  return <section className="ims-bloque ims-falta">
    <Titulo>{tp('Dónde falta oferta')}</Titulo>
    {consulta.error || !sedes ? <Estado consulta={consulta} /> : sedes.length ? <>
      <p>{tp('Búsquedas de los últimos {{dias}} días que siguen sin una oferta.', { dias: DIAS })}</p>
      <ul>{sedes.map(s => <li key={s.sede_id}>
        <span>{s.sigla} · {s.sede}
          <small>{s.cuartos_disponibles
            ? cuantos(s.cuartos_disponibles, '{{n}} cuarto disponible cerca', '{{n}} cuartos disponibles cerca')
            : tp('Ningún cuarto disponible cerca')}</small></span>
        <strong className={s.cuartos_disponibles ? undefined : 'ims-pendiente-si'}>{cifra(s.demanda.sin_oferta)}</strong>
      </li>)}</ul>
    </> : <p>{tp('Ninguna búsqueda de los últimos {{dias}} días quedó sin oferta.', { dias: DIAS })}</p>}
  </section>;
}
