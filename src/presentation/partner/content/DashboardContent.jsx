import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { simbolo } from '@/shared/moneda';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa6';
import { FiArrowUpRight, FiArrowRight, FiStar, FiHome } from 'react-icons/fi';
import { fetchDashboard } from '@/infrastructure/services/partner.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import habitacion from '../habitacion.webp';
import '../ims.css';
import '../dashboard.css';

const precio = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const POR_PAGINA = 5;

function Anillo({ cantidad, total, descripcion, pequeno = false }) {
  const valor = total ? cantidad / total * 100 : 0;
  const angulo = valor * Math.PI / 50;
  return <div className={'ims-anillo' + (pequeno ? ' ims-mini' : '')} role="img" aria-label={descripcion}>
    <svg viewBox="0 0 120 120" aria-hidden>
      <circle cx="60" cy="60" r="52" stroke={total ? '#bac1cf' : '#ebecef'} />
      {cantidad > 0 && <>
        <circle cx="60" cy="60" r="52" pathLength="100" stroke="#26252a"
          strokeDasharray={valor + ' 100'} strokeLinecap="round" />
        <circle cx={60 + 52 * Math.cos(angulo)} cy={60 + 52 * Math.sin(angulo)} r="2.2" fill="white" />
      </>}
    </svg>
    <strong>{total ? <>{Math.round(valor)}<small>%</small></> : '—'}</strong>
  </div>;
}

function Inventario({ cuartos }) {
  const grupos = new Map();
  for (const cuarto of cuartos) {
    const tipo = cuarto.tipo || 'Sin tipo';
    const grupo = grupos.get(tipo) || { total: 0, libres: 0 };
    grupo.total++;
    if (cuarto.disponibilidad === 1) grupo.libres++;
    grupos.set(tipo, grupo);
  }
  return <section className="ims-bloque ims-inventario">
    <h2>Por tipo de espacio</h2>
    {!grupos.size && <p>Aquí verás tus espacios cuando registres el primero.</p>}
    <ul>
      {[...grupos].sort((a, b) => b[1].total - a[1].total).map(([tipo, { total, libres }]) =>
        <li key={tipo}>
          <div>{tipo}<small>{libres} de {total} libres</small></div>
          <Anillo pequeno cantidad={libres} total={total} descripcion={tipo + ' · ' + libres + ' de ' + total + ' libres'} />
        </li>
      )}
    </ul>
    <Link to="/IMS/room">Ver cuartos <FiArrowRight /></Link>
  </section>;
}

function Contador({ propiedades, cuartos }) {
  const minis = cuartos.filter(c => c.tipo_cuarto_id === 4).length;
  const resenas = cuartos.reduce((total, c) => total + c.resenas, 0);
  return <div className="ims-totales">
    <Link className="ims-total" to="/IMS/property">
      <span><FiHome />Propiedades<FiArrowUpRight /></span>
      <strong>{propiedades}</strong>
      <small>{cuartos.length - minis} {cuartos.length - minis === 1 ? 'cuarto' : 'cuartos'} · {minis} {minis === 1 ? 'minidepartamento' : 'minidepartamentos'}</small>
    </Link>
    <a className="ims-total" href="#ranking">
      <span><FiStar />Reseñas<FiArrowUpRight /></span>
      <strong>{resenas}</strong>
      <small>Ver ranking de anuncios</small>
    </a>
  </div>;
}

function Actividad({ cuartos }) {
  const [campo, cambiar] = useState('vistas');
  const [seleccion, elegir] = useState(null);
  const titulo = campo === 'vistas' ? 'Vistas' : 'Reseñas';
  const total = cuartos.reduce((suma, c) => suma + (c[campo] ?? 0), 0);
  const top = cuartos.filter(c => c[campo] > 0).sort((a, b) => b[campo] - a[campo]).slice(0, 6);
  const actual = top.find(c => c.cuarto_id === seleccion) || top[0];

  return <section className="ims-bloque ims-actividad">
    <div className="ims-actividad-fila">
      <h2 className="ims-panel-cifra">Actividad <strong aria-live="polite">{total}</strong></h2>
      <SelectUI aria-label="Métrica por anuncio" value={campo} onChange={e => { cambiar(e.target.value); elegir(null); }}>
        <option value="vistas">Vistas</option>
        <option value="resenas">Reseñas</option>
      </SelectUI>
    </div>
    {actual ? <>
      <div className="ims-barras" role="group" aria-label={titulo + ' por anuncio, de mayor a menor'}>
        {top.map(c =>
          <button type="button" key={c.cuarto_id} aria-pressed={actual === c}
            aria-label={c.nombre + ', ' + c[campo] + ' ' + titulo.toLowerCase()}
            onClick={() => elegir(c.cuarto_id)} onFocus={() => elegir(c.cuarto_id)}
            onMouseEnter={() => elegir(c.cuarto_id)}>
            {c[campo]}
            <span style={{ height: (c[campo] / top[0][campo]) * 75 + '%' }} />
          </button>
        )}
      </div>
      <Link className="ims-anuncio" to={'/IMS/room/' + actual.cuarto_id}>
        <span>#{top.indexOf(actual) + 1} · {actual.nombre}</span><FiArrowUpRight />
      </Link>
    </> : <p>Aún no hay {titulo.toLowerCase()} en tus anuncios.</p>}
  </section>;
}

// la parte de las resenas del grupo que se llevo cada anuncio
function Porcentaje({ cantidad, total }) {
  const valor = total ? (cantidad * 100) / total : 0;
  return (
    <span title={cantidad + ' de ' + total + ' reseñas'} className="inline-grid size-11 place-items-center rounded-full"
      style={{ background: 'conic-gradient(#ed7929 ' + valor + '%, #f1efed 0)' }}>
      <span className="grid size-9 place-items-center rounded-full bg-white text-[11px] font-semibold">
        {total ? Math.round(valor) + '%' : '—'}
      </span>
    </span>
  );
}

function Ranking({ cuartos }) {
  const [tipo, setTipo] = useState('');
  const [estado, setEstado] = useState('');
  const [pagina, setPagina] = useState(1);

  const tipos = [...new Set(cuartos.map((c) => c.tipo).filter(Boolean))];
  const filas = cuartos.filter((c) => (!tipo || c.tipo === tipo) && (!estado || String(c.disponibilidad) === estado));
  const total = filas.reduce((suma, c) => suma + c.resenas, 0);

  const limpiar = () => { setTipo(''); setEstado(''); setPagina(1); };

  return (
    <section id="ranking" className="ims-panel-seccion min-w-0">
      <h2>Ranking de anuncios</h2>
      <p className="ims-panel-pie">Qué anuncios tuyos reciben más reseñas.</p>

      <div className="ims-panel-filtros">
        <SelectUI aria-label="Tipo" value={tipo} onChange={(e) => { setTipo(e.target.value); setPagina(1); }}>
          <option value="">Todos los tipos</option>
          {tipos.map((t) => <option key={t}>{t}</option>)}
        </SelectUI>
        <SelectUI aria-label="Estado" value={estado} onChange={(e) => { setEstado(e.target.value); setPagina(1); }}>
          <option value="">Todos los estados</option>
          <option value="1">Disponible</option>
          <option value="0">No disponible</option>
        </SelectUI>
      </div>

      {filas.length ? (
        <>
          <div className="ims-tabla ims-tabla-media">
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Ranking de anuncios">
              <table>
                <caption className="sr-only">Ranking de anuncios</caption>
                <thead>
                  <tr>
                    <th scope="col">Título</th><th scope="col">Precio</th><th scope="col">Reseñas</th>
                    <th scope="col">Vistas</th><th scope="col">Estado</th><th scope="col">Porcentaje</th>
                  </tr>
                </thead>
                <tbody>
                  {filas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map((c) => (
                    <tr key={c.cuarto_id}>
                      <td className="max-w-[210px] whitespace-normal font-medium">
                        <Link className="hover:underline" to={'/IMS/room/' + c.cuarto_id}>{c.nombre}</Link>
                      </td>
                      <td>
                        {simbolo(c.moneda)} {precio.format(c.precio)}
                        <small className="block text-[#676460]">{c.periodo}</small>
                      </td>
                      <td>
                        {c.resenas
                          ? <span className="inline-flex items-center gap-1.5" title="Valoración media y cantidad de reseñas">
                              {c.promedio}<FaStar className="text-[#e8661f]" size={12} />
                              <small className="text-[#676460]">({c.resenas})</small>
                            </span>
                          : <span className="text-[#676460]">Sin reseñas</span>}
                      </td>
                      <td>{c.vistas ?? 0}</td>
                      <td>
                        <span className={'ims-estado ' + (c.disponibilidad === 1 ? 'ims-estado-si' : 'ims-estado-espera')}>
                          {c.disponibilidad === 1 ? 'Disponible' : 'No disponible'}
                        </span>
                      </td>
                      <td><Porcentaje cantidad={c.resenas} total={total} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginator
              paginacion={{ pagina, porPagina: POR_PAGINA, total: filas.length, totalPaginas: Math.ceil(filas.length / POR_PAGINA) }}
              onPageChange={setPagina}
            />
          </div>
          <p className="ims-panel-pie mt-4">
            La estrella es la valoración media sobre 5. El porcentaje es la parte de las reseñas del grupo
            filtrado que se llevó cada anuncio.
          </p>
        </>
      ) : (
        <div className="ims-verifica-vacio">
          {cuartos.length ? (
            <>
              <p>No hay anuncios con estos filtros.</p>
              <button className="font-medium text-[#b84609] underline underline-offset-4" onClick={limpiar}>Limpiar filtros</button>
            </>
          ) : (
            <p>Aún no tienes anuncios. <Link to="/IMS/room" className="font-medium text-[#b84609] underline underline-offset-4">Ir a Cuartos</Link></p>
          )}
        </div>
      )}
    </section>
  );
}

function Disponibilidad({ cuartos }) {
  const libres = cuartos.filter(c => c.disponibilidad === 1).length;
  return <section id="disponibilidad" className="ims-bloque ims-disponibilidad">
    <h2>Disponibilidad</h2>
    <Anillo cantidad={libres} total={cuartos.length}
      descripcion={libres + ' de ' + cuartos.length + ' cuartos disponibles'} />
    <dl>
      <div><dt>Disponibles</dt><dd>{libres}</dd></div>
      <div><dt>No disponibles</dt><dd>{cuartos.length - libres}</dd></div>
    </dl>
  </section>;
}

export default function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(false);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    fetchDashboard()
      .then((res) => { if (vigente) setDatos(res); })
      .catch(() => { if (vigente) setError(true); });
    return () => { vigente = false; };
  }, [intento]);

  return (
    <main className="ims-panel">
      <h1 className="sr-only">Dashboard</h1>
      <div className="ims-panel-cuerpo">
        {datos ? (
          <>
            <div className="ims-resumen" id="contador">
              <div className="ims-portada">
                <h2>{datos.propiedades ? 'Gestiona tus espacios' : 'Registra tu primera propiedad'}</h2>
                <Link to={datos.propiedades ? '/IMS/room' : '/IMS/property'}>
                  {datos.propiedades ? 'Mis cuartos' : 'Empezar'} <FiArrowRight />
                </Link>
                <img src={habitacion} alt="" />
              </div>
              <Inventario cuartos={datos.cuartos} />
              <Contador {...datos} />
              <aside className="ims-informes" aria-label="Estadísticas">
                <Actividad cuartos={datos.cuartos} />
                <Disponibilidad cuartos={datos.cuartos} />
              </aside>
            </div>
            <Ranking cuartos={datos.cuartos} />
          </>
        ) : (
          <div className="ims-verifica-vacio col-span-full" role="status">
            {error
              ? <>No se pudo cargar el panel. <button type="button" className="font-medium text-[#b84609] underline underline-offset-4" onClick={() => { setError(false); setIntento((i) => i + 1); }}>Reintentar</button></>
              : 'Cargando panel…'}
          </div>
        )}
      </div>
    </main>
  );
}
