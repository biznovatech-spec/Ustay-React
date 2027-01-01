import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight } from 'react-icons/fi';
import { api } from '@/infrastructure/http';
import Cuenta from '@/presentation/components/common/Cuenta';
import { Skeleton, SkeletonArea } from '@/presentation/components/common/skeleton';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import Medidor from '@/presentation/partner/components/Medidor';
import Evolucion from './supervision/Evolucion';
import { comparar } from './supervision/comparar';
import { FaltaOferta, RecorridoBreve } from './crecimiento/ResumenCrecimiento';
import '@/presentation/partner/dashboard.css';
import { cuantos, tp } from '@/i18n/panel';

const acceso = { auth: true };
const cifra = valor => new Intl.NumberFormat('es-PE').format(valor ?? 0);

// administracion decide los cambios de nombre; las demas propiedades las ve, pero las resuelve un inspector
const BANDEJAS = [
  ['solicitudes', 'Solicitudes de partner', 'solicitudes'],
  ['verificaciones', 'Propiedades por verificar', 'propiedades'],
  ['nombres', 'Cambios de nombre por aprobar', 'nombres'],
  ['recargas', 'Recargas por confirmar', 'recargas'],
  ['comisiones', 'Comisiones por revisar', 'comisiones'],
  ['reclamaciones', 'Reclamaciones nuevas', 'reclamaciones'],
  ['reportes', 'Comentarios reportados', 'reportes'],
  ['sedes', 'Sedes sugeridas', 'universidades'],
];
const pedirHistorial = () => api.get('/ims/admin/historial', acceso);
const pedirBandejas = () => api.get('/ims/admin/pendientes', acceso);

function espera(desde) {
  const dias = Math.floor((Date.now() - Date.parse(desde)) / 86400000);
  return dias < 1 ? tp('Llegó en las últimas 24 horas') : cuantos(dias, 'La más antigua espera hace {{n}} día', 'La más antigua espera hace {{n}} días');
}

function Pendientes() {
  const { datos, cargando } = useConsulta(pedirBandejas);
  const alDia = BANDEJAS.every(([clave]) => datos?.[clave]?.cantidad === 0);
  return <section className="ims-bloque ims-pendientes" aria-busy={cargando || undefined}>
    <h2>{tp('Por atender')}</h2>
    {alDia && <p>{tp('Todo está al día.')}</p>}
    <ul>{BANDEJAS.map(([clave, titulo, ruta]) => {
      const { cantidad, desde } = datos?.[clave] ?? {};
      return <li key={clave}>
        <Link to={'/IMS/admin/' + ruta}>
          <span>{tp(titulo)}{cantidad > 0 && desde && <small>{espera(desde)}</small>}</span>
          <strong className={cantidad > 0 ? 'ims-pendiente-si' : undefined}>
            {cantidad == null
              ? <>{cargando ? '…' : '—'}<span className="sr-only">{cargando ? tp('Cargando') : tp('No se pudo consultar')}</span></>
              : cifra(cantidad)}
          </strong>
          <FiChevronRight aria-hidden="true" />
        </Link>
      </li>;
    })}</ul>
  </section>;
}

const PROPIEDADES = { titulo: 'Propiedades', ruta: 'propiedades', logrado: 'de {{total}} verificadas', resto: '{{n}} sin verificar' };
const ANUNCIOS = { titulo: 'Anuncios', ruta: 'anuncios', logrado: 'de {{total}} activos', resto: '{{n}} sin actividad ahora' };

function Parte({ titulo, ruta, cantidad = 0, total = 0, logrado, resto }) {
  return <Link to={'/IMS/admin/' + ruta} className="ims-bloque ims-parte">
    <h2>{tp(titulo)}<FiChevronRight aria-hidden="true" /></h2>
    <p className="ims-cifra"><strong><Cuenta valor={cantidad} /></strong> <span>{tp(logrado, { total: cifra(total) })}</span></p>
    <Medidor cantidad={cantidad} total={total} />
    <p>{tp(resto, { n: cifra(total - cantidad) })}</p>
  </Link>;
}

const ROLES = [['usuarios', 'Usuarios'], ['partners', 'Partners'], ['inspectores', 'Inspectores'], ['administradores', 'Administradores']];

function Comunidad({ datos, antes }) {
  const cambio = comparar(datos.cuentas, antes, 'cuentas');
  return <Link to="/IMS/admin/usuarios" className="ims-bloque ims-comunidad">
    <h2>{tp('Cuentas totales')}<FiChevronRight aria-hidden="true" /></h2>
    <p className="ims-cifra"><strong><Cuenta valor={datos.cuentas ?? 0} /></strong>{cambio && <> <span>{cambio}</span></>}</p>
    <div className="ims-reparto" aria-hidden="true">
      {ROLES.map(([clave]) => datos[clave] > 0 && <span key={clave} data-rol={clave} style={{ flexGrow: datos[clave] }} />)}
    </div>
    <dl>{ROLES.map(([clave, titulo]) => <div key={clave} data-rol={clave}>
      <dt>{tp(titulo)}</dt><dd>{cifra(datos[clave])}</dd>
    </div>)}</dl>
  </Link>;
}

export default function ResumenAdmin() {
  const { datos, error, recargar } = useConsulta(useCallback(() => api.get('/ims/admin/resumen', acceso), []));
  const { datos: historial } = useConsulta(pedirHistorial);
  if (error) return <button className="underline" onClick={recargar}>{tp('No se pudo cargar. Reintentar')}</button>;
  if (!datos) return <SkeletonArea label={tp('Cargando el resumen')}><div className="grid gap-5 lg:grid-cols-2">
    <Skeleton className="h-80 !rounded-3xl" /><Skeleton className="h-80 !rounded-3xl" />
  </div></SkeletonArea>;
  const { cuartos = 0, cuartos_disponibles: libres = 0 } = datos;
  return <div className="ims-tablero ims-tablero-admin entra">
    <div className="ims-columna">
      <section className="ims-bloque ims-principal">
        <h2>{tp('Cuartos disponibles')}</h2>
        <p className="ims-cifra ims-cifra-mayor"><strong><Cuenta valor={libres} /></strong> <span>{tp('de {{cuartos}}', { cuartos: cifra(cuartos) })}</span></p>
        <Medidor ancho cantidad={libres} total={cuartos} descripcion={tp('{{libres}} de {{cuartos}} cuartos disponibles', { libres, cuartos })} />
        <p>{tp('{{cuartos}} no están disponibles ahora.', { cuartos: cifra(cuartos - libres) })}</p>
        <Evolucion dias={historial?.dias} actual={libres} />
      </section>
      <Parte {...PROPIEDADES}
        cantidad={datos.propiedades_verificadas} total={datos.propiedades} />
      <Parte {...ANUNCIOS}
        cantidad={datos.anuncios_activos} total={datos.anuncios} />
    </div>
    <Pendientes />
    <RecorridoBreve />
    <FaltaOferta />
    <Comunidad datos={datos} antes={historial?.dias?.[0]} />
  </div>;
}
