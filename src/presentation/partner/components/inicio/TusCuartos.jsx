import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEye, FiHeart, FiStar } from 'react-icons/fi';
import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { Paginator } from '@/presentation/components/common/Paginator';
import { simbolo } from '@/shared/moneda';
import { fotoPublica } from '@/shared/fotos';
import { diaDePeru } from '@/shared/fechas';
import { cuantos, tp } from '@/i18n/panel';

const POR_PAGINA = 6;
const precio = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 });
const de = campo => c => Number(c[campo]) || 0;
// con la misma cifra gana el que mas gente vio
const ORDENES = {
  vistas: ['Más vistos', de('vistas')],
  guardados: ['Más guardados', de('guardados')],
  promedio: ['Mejor valorados', de('promedio')],
};

function queda(hasta) {
  const dias = Math.round((Date.parse(hasta) - Date.parse(diaDePeru(new Date()))) / 86400000);
  if (dias < 1) return tp('Destacado · termina hoy');
  return cuantos(dias, 'Destacado · queda {{n}} día', 'Destacado · quedan {{n}} días');
}

function Dato({ Icono, texto, children }) {
  return <li><Icono aria-hidden="true" /><span aria-hidden="true">{children}</span><span className="sr-only">{texto}</span></li>;
}

function Cuarto({ cuarto: c }) {
  const vistas = c.vistas ?? 0;
  return <article className="ims-card">
    <div className="ims-foto">
      <img src={fotoPublica(c.foto, c.cuarto_id)} alt="" loading="lazy" />
      {c.destacado_hasta && <span className="ims-destacado">{queda(c.destacado_hasta)}</span>}
    </div>
    <div className="ims-cuerpo">
      <h2><Link to={'/IMS/room/' + c.cuarto_id}>{c.nombre}</Link></h2>
      <p className="ims-meta"><span>{tp(c.tipo || 'Cuarto')}</span>{c.propiedad && <span>{c.propiedad}</span>}</p>
      <p className="ims-precio">{simbolo(c.moneda)} {precio.format(c.precio)}{c.periodo && <small>{' ' + tp(c.periodo).toLowerCase()}</small>}</p>
      <ul className="inicio-datos">
        <Dato Icono={FiEye} texto={[cuantos(vistas, '{{n}} vista', '{{n}} vistas'), c.vistas_semana && tp('{{n}} esta semana', { n: c.vistas_semana })].filter(Boolean).join(', ')}>
          {vistas}{c.vistas_semana > 0 && <small> {tp('{{n}} esta semana', { n: '+' + c.vistas_semana })}</small>}
        </Dato>
        {c.guardados != null && <Dato Icono={FiHeart} texto={cuantos(c.guardados, '{{n}} persona lo guardó', '{{n}} personas lo guardaron')}>{c.guardados}</Dato>}
        <Dato Icono={FiStar} texto={c.resenas ? cuantos(c.resenas, '{{nota}} de 5 en {{n}} reseña', '{{nota}} de 5 en {{n}} reseñas', { nota: c.promedio }) : tp('Sin reseñas')}>
          {c.resenas ? <>{c.promedio} <small>({c.resenas})</small></> : '—'}
        </Dato>
      </ul>
      <p><span className={'ims-estado ' + (c.disponibilidad === 1 ? 'ims-estado-si' : 'ims-estado-no')}>
        {c.disponibilidad === 1 ? tp('Disponible') : tp('No disponible')}
      </span></p>
    </div>
  </article>;
}

export default function TusCuartos({ cuartos }) {
  const [filtros, setFiltros] = useState({ tipo: '', estado: '', orden: 'vistas', pagina: 1 });
  const { tipo, estado, orden, pagina } = filtros;
  const elegir = campo => e => setFiltros(antes => ({ ...antes, [campo]: e.target.value, pagina: 1 }));

  const tipos = [...new Set(cuartos.map(c => c.tipo).filter(Boolean))];
  const peso = ORDENES[orden][1];
  const filas = cuartos
    .filter(c => (!tipo || c.tipo === tipo) && (!estado || String(c.disponibilidad) === estado))
    .sort((a, b) => peso(b) - peso(a) || de('vistas')(b) - de('vistas')(a));

  return <section id="cuartos" className="inicio-seccion">
    <div className="inicio-cabecera">
      <h2>{tp('Tus cuartos')}</h2>
      <div className="ims-panel-filtros">
        <SelectUI aria-label={tp('Ordenar')} value={orden} onChange={elegir('orden')}>
          {Object.entries(ORDENES).map(([clave, [nombre]]) => <option key={clave} value={clave}>{tp(nombre)}</option>)}
        </SelectUI>
        {tipos.length > 1 && <SelectUI aria-label={tp('Tipo')} value={tipo} onChange={elegir('tipo')}>
          <option value="">{tp('Todos los tipos')}</option>
          {tipos.map(t => <option key={t} value={t}>{tp(t)}</option>)}
        </SelectUI>}
        <SelectUI aria-label={tp('Estado')} value={estado} onChange={elegir('estado')}>
          <option value="">{tp('Todos los estados')}</option>
          <option value="1">{tp('Disponible')}</option>
          <option value="0">{tp('No disponible')}</option>
        </SelectUI>
      </div>
    </div>
    {filas.length ? <>
      <div className="inicio-cuartos">
        {filas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA).map(c => <Cuarto key={c.cuarto_id} cuarto={c} />)}
      </div>
      <Paginator
        paginacion={{ pagina, porPagina: POR_PAGINA, total: filas.length, totalPaginas: Math.ceil(filas.length / POR_PAGINA) }}
        onPageChange={destino => setFiltros(antes => ({ ...antes, pagina: destino }))}
      />
    </> : <div className="ims-verifica-vacio">
      <p>{tp('No hay cuartos con estos filtros.')}</p>
      <button type="button" className="font-medium text-teja underline underline-offset-4"
        onClick={() => setFiltros({ tipo: '', estado: '', orden, pagina: 1 })}>{tp('Limpiar filtros')}</button>
    </div>}
  </section>;
}
