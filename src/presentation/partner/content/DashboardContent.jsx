import { simbolo } from '@/shared/moneda';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa6';
import { FiHome, FiColumns, FiBarChart2, FiEye } from 'react-icons/fi';
import { PiBuildings, PiDoorOpen } from 'react-icons/pi';
import { fetchDashboard } from '@/infrastructure/services/partner.service';
import { Paginator } from '@/presentation/components/common/Paginator';
import PropertyHeader from '../components/PropertyHeader';
import '../ims.css';

const precio = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const POR_PAGINA = 5;
const SECCIONES = [['contador', 'Contador'], ['ranking', 'Ranking'], ['disponibilidad', 'Disponibilidad']];

function Menu() {
  const [activo, setActivo] = useState('contador');
  return (
    <nav aria-label="Secciones del panel" className="ims-panel-menu">
      {SECCIONES.map(([id, titulo]) => (
        <a key={id} href={'#' + id} onClick={() => setActivo(id)}
          aria-current={activo === id ? 'location' : undefined} className="ims-menu-item">{titulo}</a>
      ))}
    </nav>
  );
}

function Contador({ propiedades, cuartos }) {
  const minis = cuartos.filter((c) => c.tipo_cuarto_id === 4).length;
  const vistas = cuartos.reduce((total, cuarto) => total + (cuarto.vistas ?? 0), 0);
  const cifras = [
    ['Propiedades', propiedades, FiHome, 'property'],
    ['Minidepartamentos', minis, PiBuildings, 'room'],
    ['Cuartos', cuartos.length - minis, PiDoorOpen, 'room'],
    ['Vistas', vistas, FiEye, null],
  ];

  return (
    <section id="contador" className="ims-panel-seccion">
      <h2><FiColumns />Contador</h2>
      <p className="ims-panel-pie">Lo que tienes publicado hoy y cuánto se ha mirado.</p>
      <div className="ims-panel-cifras">
        {cifras.map(([titulo, valor, Icono, ruta]) => {
          const contenido = <><span><Icono aria-hidden />{titulo}</span><strong>{valor}</strong></>;
          return ruta
            ? <Link key={titulo} to={'/IMS/' + ruta} className="ims-panel-cifra">{contenido}</Link>
            : <div key={titulo} className="ims-panel-cifra">{contenido}</div>;
        })}
      </div>
    </section>
  );
}

// la parte de las resenas del grupo que se llevo cada anuncio
function Porcentaje({ cantidad, total }) {
  const valor = total ? (cantidad * 100) / total : 0;
  const color = valor >= 50 ? '#3d8a5b' : valor >= 20 ? '#c08320' : '#9c2f22';
  return (
    <span title={cantidad + ' de ' + total + ' reseñas'} className="inline-grid size-11 place-items-center rounded-full"
      style={{ background: 'conic-gradient(' + color + ' ' + valor + '%, #f1efed 0)' }}>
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
      <h2><FaStar size={19} />Ranking</h2>
      <p className="ims-panel-pie">Qué anuncios tuyos reciben más reseñas.</p>

      <div className="ims-panel-filtros">
        <select aria-label="Tipo" value={tipo} onChange={(e) => { setTipo(e.target.value); setPagina(1); }}>
          <option value="">Todos los tipos</option>
          {tipos.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Estado" value={estado} onChange={(e) => { setEstado(e.target.value); setPagina(1); }}>
          <option value="">Todos los estados</option>
          <option value="1">Disponible</option>
          <option value="0">No disponible</option>
        </select>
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
  const libres = cuartos.filter((c) => c.disponibilidad === 1).length;
  const ocupados = cuartos.length - libres;
  const porcentaje = cuartos.length ? (100 * libres) / cuartos.length : 0;

  return (
    <section id="disponibilidad" className="ims-panel-seccion">
      <h2><FiBarChart2 />Disponibilidad</h2>
      <p className="ims-panel-pie">Cuántos de tus cuartos están libres ahora mismo.</p>
      <p className="ims-panel-leyenda">
        <span className="ims-leyenda-si">{libres} disponibles</span>
        <span className="ims-leyenda-no">{ocupados} no disponibles</span>
      </p>
      <div className="ims-panel-barra" role="img"
        aria-label={libres + ' de ' + cuartos.length + ' cuartos disponibles'}>
        <span style={{ width: porcentaje + '%' }} />
        <span style={{ width: 100 - porcentaje + '%' }} />
      </div>
    </section>
  );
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
      <PropertyHeader
        title="Dashboard"
        descripcion="Mira cuántos anuncios tienes publicados, cuáles reciben más reseñas y cuántos cuartos siguen libres."
      />
      <div className="ims-panel-cuerpo">
        {datos ? (
          <>
            <Menu />
            <div className="min-w-0">
              <Contador {...datos} />
              <Ranking cuartos={datos.cuartos} />
              <Disponibilidad cuartos={datos.cuartos} />
            </div>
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
