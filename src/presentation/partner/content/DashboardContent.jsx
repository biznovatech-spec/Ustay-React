import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { simbolo } from '@/shared/moneda';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa6';
import { FiArrowUpRight, FiArrowRight, FiChevronRight } from 'react-icons/fi';
import { fetchDashboard } from '@/infrastructure/services/partner.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import Medidor from '../components/Medidor';
import PorHacer from '../components/PorHacer';
import PropertyHeader from '../components/PropertyHeader';
import habitacion from '../habitacion.webp';
import '../ims.css';
import '../dashboard.css';

const precio = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const POR_PAGINA = 5;

function Tipos({ cuartos }) {
  const grupos = new Map();
  for (const cuarto of cuartos) {
    const tipo = cuarto.tipo || 'Sin tipo';
    const grupo = grupos.get(tipo) || { total: 0, libres: 0 };
    grupo.total++;
    if (cuarto.disponibilidad === 1) grupo.libres++;
    grupos.set(tipo, grupo);
  }
  return <ul className="ims-tipos" aria-label="Por tipo de espacio">
    {[...grupos].sort((a, b) => b[1].total - a[1].total).map(([tipo, { total, libres }]) =>
      <li key={tipo}>
        <div>{tipo}<small>{libres} de {total} libres</small></div>
        <Medidor cantidad={libres} total={total} descripcion={tipo + ' · ' + libres + ' de ' + total + ' libres'} />
      </li>
    )}
  </ul>;
}

function Disponibilidad({ cuartos }) {
  const libres = cuartos.filter(c => c.disponibilidad === 1).length;
  return <section className="ims-bloque ims-principal">
    <h2>Cuartos disponibles</h2>
    <p className="ims-cifra ims-cifra-mayor"><strong>{libres}</strong> <span>de {cuartos.length}</span></p>
    <Medidor ancho cantidad={libres} total={cuartos.length} descripcion={libres + ' de ' + cuartos.length + ' cuartos disponibles'} />
    <Tipos cuartos={cuartos} />
  </section>;
}

function Totales({ propiedades, cuartos }) {
  const minis = cuartos.filter(c => c.tipo_cuarto_id === 4).length;
  const resenas = cuartos.reduce((total, c) => total + c.resenas, 0);
  const promedio = resenas && cuartos.reduce((suma, c) => suma + (Number(c.promedio) || 0) * c.resenas, 0) / resenas;
  return <>
    <Link className="ims-bloque ims-dato" to="/IMS/property">
      <h2>Propiedades<FiChevronRight aria-hidden="true" /></h2>
      <p className="ims-cifra"><strong>{propiedades}</strong></p>
      <p>{cuartos.length - minis} {cuartos.length - minis === 1 ? 'cuarto' : 'cuartos'} · {minis} {minis === 1 ? 'minidepartamento' : 'minidepartamentos'}</p>
    </Link>
    <a className="ims-bloque ims-dato" href="#ranking">
      <h2>Reseñas<FiChevronRight aria-hidden="true" /></h2>
      <p className="ims-cifra"><strong>{resenas}</strong></p>
      <p>{promedio ? promedio.toFixed(1) + ' de 5 en promedio' : 'Todavía sin valoraciones'}</p>
    </a>
  </>;
}

function Actividad({ cuartos }) {
  const [campo, cambiar] = useState('vistas');
  const [seleccion, elegir] = useState(null);
  const titulo = campo === 'vistas' ? 'Vistas' : 'Reseñas';
  const total = cuartos.reduce((suma, c) => suma + (c[campo] ?? 0), 0);
  const top = cuartos.filter(c => c[campo] > 0).sort((a, b) => b[campo] - a[campo]).slice(0, 5);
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
            <span>{c.nombre}</span><strong>{c[campo]}</strong>
            <span className="ims-medidor-pista" aria-hidden="true"><span style={{ width: (c[campo] / top[0][campo]) * 100 + '%' }} /></span>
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
  return <div className="ims-ranking-parte" title={cantidad + ' de ' + total + ' reseñas'}>
    <Medidor cantidad={cantidad} total={total} />
    <span>{total ? Math.round(cantidad * 100 / total) + '%' : '—'}</span>
  </div>;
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
                    <th scope="col">Vistas</th><th scope="col">Estado</th><th scope="col">Parte de las reseñas</th>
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
            La estrella es la valoración media sobre 5. La última columna compara las reseñas de cada anuncio
            con las del grupo filtrado.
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

function Empezar({ propiedades }) {
  return <section className="ims-bloque ims-empezar">
    <h2>{propiedades ? 'Registra tu primer cuarto' : 'Registra tu primera propiedad'}</h2>
    <p>{propiedades ? 'Aquí verás su disponibilidad, visitas y reseñas.' : 'Cuando esté verificada, podrás publicar tus cuartos.'}</p>
    <Link to={propiedades ? '/IMS/room' : '/IMS/property'}>Empezar <FiArrowRight /></Link>
    <img src={habitacion} alt="" />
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
      <PropertyHeader title="Dashboard" descripcion="Lo que te espera hoy y cómo van tus cuartos." />
      <div className="ims-panel-cuerpo">
        {datos ? (
          <>
            {datos.cuartos.length ? (
              <div className="ims-tablero ims-tablero-partner">
                <PorHacer cuartos={datos.cuartos} />
                <div className="ims-columna">
                  <Disponibilidad cuartos={datos.cuartos} />
                  <Totales {...datos} />
                </div>
                <Actividad cuartos={datos.cuartos} />
              </div>
            ) : <Empezar propiedades={datos.propiedades} />}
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
