import { useCallback, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/presentation/components/common/Button';
import { Paginator } from '@/presentation/components/common/Paginator';
import SelectorUniversidad from '@/presentation/components/geo/SelectorUniversidad';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { obtenerContactos, obtenerRecorrido, obtenerSedes } from '@/infrastructure/services/crecimiento.service';
import { regionActiva } from '@/i18n';
import { diaCompleto } from '@/shared/busqueda';
import { diaDePeru as dia, haceDias } from '@/shared/fechas';
import './crecimiento.css';

const DIAS = 30;
const DIAS_MAXIMO = 366;
const ORDENES = ['sin_oferta', 'disponibles', 'creadas'];

const cifra = (valor) => Number(valor).toLocaleString(regionActiva());
const fechaLarga = (fecha) => diaCompleto(fecha, regionActiva());

// un guion no basta: cero es «no hubo» y esto es «no se sabe»
function Cifra({ valor, falta = 'crecimiento.sinDatos' }) {
  const { t } = useTranslation();
  return valor === null ? <span className="crecimiento-falta">{t(falta)}</span> : cifra(valor);
}

function Tabla({ titulo, nota, aviso, clase = '', cargando, children }) {
  const id = useId();
  return (
    <div className={'ims-tabla crecimiento-tabla ' + clase} aria-busy={cargando || undefined}>
      <h3 id={id}>{titulo}</h3>
      {aviso && <p className="crecimiento-salto">{aviso}</p>}
      {nota && <p className="crecimiento-nota">{nota}</p>}
      {/* en el celular la tabla se desplaza: con el foco dentro, tambien con las flechas */}
      <div className="overflow-x-auto" role="region" aria-labelledby={id} tabIndex={0}>
        <table aria-labelledby={id}>{children}</table>
      </div>
    </div>
  );
}

function Bloque({ titulo, intro, consulta, children }) {
  const { t } = useTranslation();
  const id = useId();
  const { datos, cargando, error, recargar } = consulta;
  return (
    <section className="crecimiento-bloque" aria-labelledby={id}>
      <h2 id={id}>{titulo}</h2>
      <p className="crecimiento-intro">{intro}</p>
      {error && (
        <div role="alert" className="crecimiento-aviso">
          <p>{t('crecimiento.error')}</p>
          <Button size="sm" variant="outline" onClick={recargar}>{t('crecimiento.reintentar')}</Button>
        </div>
      )}
      {cargando && <p role="status" className="crecimiento-nota">{t('crecimiento.cargando')}</p>}
      {datos && !error && children(datos)}
    </section>
  );
}

// una barra por paso, del mismo tono; el salto donde se quedan mas personas se dice con palabras
function Embudo({ cohorte: { etapas, ventana_dias: dias, completa }, cargando }) {
  const { t } = useTranslation();
  const saltos = etapas.slice(1).map((e, i) => ({ desde: etapas[i], hasta: e, menos: etapas[i].unicos - e.unicos }));
  const mayor = saltos.reduce((peor, s) => (s.menos > peor.menos ? s : peor), saltos[0]);
  return (
    <Tabla titulo={t('crecimiento.recorrido.cohorte')} cargando={cargando} clase="crecimiento-embudo"
      nota={[t('crecimiento.recorrido.cohorteNota', { dias }), !completa && t('crecimiento.recorrido.incompleta', { dias })].filter(Boolean).join(' ')}
      aviso={mayor?.menos > 0 && t('crecimiento.recorrido.salto', {
        menos: cifra(mayor.menos), total: cifra(mayor.desde.unicos),
        desde: t(`crecimiento.etapa.${mayor.desde.etapa}`), hasta: t(`crecimiento.etapa.${mayor.hasta.etapa}`),
      })}>
      <thead><tr>
        {['etapa', 'unicos', 'porcentaje'].map((c) => <th key={c} scope="col">{t(`crecimiento.columna.${c}`)}</th>)}
      </tr></thead>
      <tbody>{etapas.map(({ etapa, unicos, porcentaje }) => (
        <tr key={etapa} data-salto={mayor?.menos > 0 && etapa === mayor.hasta.etapa ? '' : undefined}>
          <th scope="row">
            {t(`crecimiento.etapa.${etapa}`)}
            <span className="crecimiento-barra" aria-hidden="true"><span style={{ width: Math.min(100, porcentaje ?? 0) + '%' }} /></span>
          </th>
          <td>{cifra(unicos)}</td>
          <td>{porcentaje === null ? '—' : cifra(porcentaje) + ' %'}</td>
        </tr>
      ))}</tbody>
    </Tabla>
  );
}

function Recorrido({ filtros }) {
  const { t } = useTranslation();
  const consulta = useConsulta(useCallback(() => obtenerRecorrido(filtros), [filtros]));
  return (
    <Bloque titulo={t('crecimiento.recorrido.titulo')} intro={t('crecimiento.recorrido.intro')} consulta={consulta}>
      {({ actividad, cohorte, atribucion, rango }) => {
        const vista = actividad.find(({ etapa }) => etapa === 'vista');
        const parcial = vista.registrado_desde && vista.registrado_desde > rango.desde;
        const sinActividad = actividad.every(({ unicos, sin_fecha }) => unicos === 0 && !sin_fecha);
        return (
          <>
            {parcial && <p className="crecimiento-aviso">{t('crecimiento.recorrido.parcial', { fecha: fechaLarga(vista.registrado_desde) })}</p>}
            {atribucion === 'proximidad' && <p className="crecimiento-aviso">{t('crecimiento.proximidad')}</p>}
            {sinActividad && <p role="status" className="crecimiento-aviso">{t('crecimiento.sinActividad')}</p>}
            {cohorte
              ? cohorte.etapas[0].unicos > 0
                ? <Embudo cohorte={cohorte} cargando={consulta.cargando} />
                : !sinActividad && <p className="crecimiento-nota">{t('crecimiento.recorrido.cohorteVacia')}</p>
              : <p className="crecimiento-aviso">{t('crecimiento.recorrido.sinCohorte')}</p>}
            <Tabla titulo={t('crecimiento.recorrido.actividad')} nota={t('crecimiento.recorrido.actividadNota')} cargando={consulta.cargando}>
              <thead><tr>
                {['etapa', 'unicos', 'eventos', 'sinFecha'].map((c) => <th key={c} scope="col">{t(`crecimiento.columna.${c}`)}</th>)}
              </tr></thead>
              <tbody>{actividad.map(({ etapa, unicos, eventos, sin_fecha }) => (
                <tr key={etapa}>
                  <th scope="row">{t(`crecimiento.etapa.${etapa}`)}</th>
                  <td><Cifra valor={unicos} /></td>
                  <td><Cifra valor={eventos} falta="crecimiento.noSeGuarda" /></td>
                  <td>{cifra(sin_fecha)}</td>
                </tr>
              ))}</tbody>
            </Tabla>
          </>
        );
      }}
    </Bloque>
  );
}

function General({ general }) {
  const { t } = useTranslation();
  const { demanda, reservas } = general;
  const datos = [
    ['cuartos', general.cuartos_disponibles, general.cuartos_sin_sede],
    ['creadas', demanda.creadas, demanda.abiertas],
    ['sinOferta', demanda.sin_oferta, demanda.ofertas],
    ['reservas', reservas.solicitudes, reservas.sin_sede],
    ['aceptadas', reservas.aceptadas],
    ['confirmadas', reservas.confirmadas],
  ];
  return (
    <dl className="crecimiento-general">
      {datos.map(([clave, valor, detalle]) => (
        <div key={clave}>
          <dt>{t(`crecimiento.general.${clave}`)}</dt>
          <dd>
            <strong>{cifra(valor)}</strong>
            {detalle != null && <small>{t(`crecimiento.general.${clave}Detalle`, { cifra: cifra(detalle) })}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const GRUPOS = [
  ['demanda', ['creadas', 'abiertas', 'con_oferta', 'sin_oferta', 'ofertas']],
  ['cercania', ['solicitudes', 'aceptadas', 'confirmadas']],
];

function Sedes({ filtros }) {
  const { t } = useTranslation();
  const [orden, ordenar] = useState('sin_oferta');
  const consulta = usePaginado(obtenerSedes, { porPagina: 10, parametros: { ...filtros, orden }, desplazar: false });
  return (
    <Bloque titulo={t('crecimiento.sedes.titulo')} intro={t('crecimiento.sedes.intro')} consulta={consulta}>
      {({ sedes, general, inventario_al }) => (
        <>
          <General general={general} />
          <label className="crecimiento-orden">{t('crecimiento.sedes.ordenar')}
            <select value={orden} onChange={(e) => ordenar(e.target.value)}>
              {ORDENES.map((clave) => <option key={clave} value={clave}>{t(`crecimiento.orden.${clave}`)}</option>)}
            </select>
          </label>
          <Tabla titulo={t('crecimiento.sedes.tabla')} cargando={consulta.cargando}
            nota={t('crecimiento.sedes.nota', {
              momento: new Date(inventario_al).toLocaleString(regionActiva(), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' }),
            })}>
            <thead>
              <tr>
                <th scope="col" rowSpan={2}>{t('crecimiento.columna.sede')}</th>
                <th scope="col" rowSpan={2}>{t('crecimiento.columna.cuartos')}</th>
                {GRUPOS.map(([grupo, campos]) => <th key={grupo} scope="colgroup" colSpan={campos.length}>{t(`crecimiento.columna.${grupo}`)}</th>)}
              </tr>
              <tr>{GRUPOS.flatMap(([grupo, campos]) => campos.map((campo) =>
                <th key={grupo + campo} scope="col">{t(`crecimiento.columna.${campo}`)}</th>))}</tr>
            </thead>
            <tbody>{sedes.map((sede) => (
              <tr key={sede.sede_id}>
                <th scope="row">
                  {sede.sigla} · {sede.sede}
                  {sede.demanda.sin_oferta > 0 && !sede.cuartos_disponibles &&
                    <span className="ims-estado ims-estado-espera">{t('crecimiento.sedes.falta')}</span>}
                </th>
                <td>{cifra(sede.cuartos_disponibles)}</td>
                {GRUPOS.flatMap(([grupo, campos]) => campos.map((campo) => <td key={grupo + campo}>{cifra(sede[grupo][campo])}</td>))}
              </tr>
            ))}</tbody>
          </Tabla>
          <Paginator paginacion={consulta.paginacion} onPageChange={consulta.irAPagina} />
        </>
      )}
    </Bloque>
  );
}

function Contactos({ filtros }) {
  const { t } = useTranslation();
  const consulta = useConsulta(useCallback(() => obtenerContactos(filtros), [filtros]));
  return (
    <Bloque titulo={t('crecimiento.contactos.titulo')} intro={t('crecimiento.contactos.intro')} consulta={consulta}>
      {({ primer_mensaje, desde_oferta, externos, atribucion, rango }) => {
        const inicios = [desde_oferta, ...externos].map((c) => c.registrado_desde).filter(Boolean).sort();
        const desde = inicios.at(-1);
        const filas = [
          ['mensaje', primer_mensaje],
          ['oferta', desde_oferta.contactos],
          ...externos.map(({ canal, intentos, estudiantes }) => [canal, intentos, estudiantes]),
        ];
        return (
          <>
            {desde > rango.desde && <p className="crecimiento-aviso">{t('crecimiento.contactos.parcial', { fecha: fechaLarga(desde) })}</p>}
            {atribucion === 'proximidad' && <p className="crecimiento-aviso">{t('crecimiento.contactos.proximidad')}</p>}
            <Tabla titulo={t('crecimiento.contactos.tabla')} nota={t('crecimiento.contactos.nota')} cargando={consulta.cargando}>
              <thead><tr>
                {['origen', 'cantidad', 'estudiantes', 'cuenta'].map((c) => <th key={c} scope="col" className={c === 'cuenta' ? 'crecimiento-texto' : undefined}>{t(`crecimiento.columna.${c}`)}</th>)}
              </tr></thead>
              <tbody>{filas.map(([clave, cantidad, estudiantes]) => (
                <tr key={clave}>
                  <th scope="row">{t(`crecimiento.origen.${clave}`)}</th>
                  <td><Cifra valor={cantidad} /></td>
                  <td>{estudiantes === undefined ? '—' : <Cifra valor={estudiantes} />}</td>
                  <td className="crecimiento-texto">{t(`crecimiento.cuenta.${['mensaje', 'oferta'].includes(clave) ? clave : 'clic'}`)}</td>
                </tr>
              ))}</tbody>
            </Tabla>
          </>
        );
      }}
    </Bloque>
  );
}

function Filtros({ filtros, aplicar }) {
  const { t } = useTranslation();
  const [borrador, editar] = useState(filtros);
  const [fallo, setFallo] = useState('');
  const poner = (cambio) => { setFallo(''); editar((previo) => ({ ...previo, ...cambio })); };

  function enviar(evento) {
    evento.preventDefault();
    const { desde, hasta } = borrador;
    const dias = (Date.parse(hasta) - Date.parse(desde)) / 86400000 + 1;
    if (!(dias >= 1)) return setFallo(t('crecimiento.filtro.orden'));
    if (dias > DIAS_MAXIMO) return setFallo(t('crecimiento.filtro.maximo', { dias: DIAS_MAXIMO }));
    // siempre un objeto nuevo: aplicar lo mismo vuelve a consultar
    aplicar({ ...borrador });
  }

  return (
    <form className="ims-superficie crecimiento-filtros" onSubmit={enviar}>
      <label className="grid gap-1">{t('crecimiento.filtro.desde')}
        <input type="date" required max={dia(new Date())} value={borrador.desde} onChange={(e) => poner({ desde: e.target.value })} />
      </label>
      <label className="grid gap-1">{t('crecimiento.filtro.hasta')}
        <input type="date" required max={dia(new Date())} value={borrador.hasta} onChange={(e) => poner({ hasta: e.target.value })} />
      </label>
      <SelectorUniversidad universidadId={borrador.universidad_id} sedeId={borrador.sede_id} vacio={t('crecimiento.filtro.todas')}
        onChange={(universidad_id, sede_id) => poner({ universidad_id, sede_id })} />
      <Button type="submit">{t('crecimiento.filtro.aplicar')}</Button>
      {fallo && <p role="alert" className="crecimiento-fallo">{fallo}</p>}
    </form>
  );
}

export default function CrecimientoAdmin() {
  const { t } = useTranslation();
  const [filtros, aplicar] = useState(() => ({ desde: haceDias(DIAS - 1), hasta: haceDias(0), universidad_id: '', sede_id: '' }));
  return (
    <div className="crecimiento">
      <Filtros filtros={filtros} aplicar={aplicar} />
      <p className="crecimiento-rango" aria-live="polite">
        {t('crecimiento.rango', { desde: fechaLarga(filtros.desde), hasta: fechaLarga(filtros.hasta) })}
      </p>
      <Recorrido filtros={filtros} />
      <Sedes filtros={filtros} />
      <Contactos filtros={filtros} />
    </div>
  );
}
