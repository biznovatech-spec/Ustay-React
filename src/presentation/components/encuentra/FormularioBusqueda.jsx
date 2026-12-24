import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/presentation/components/common/Button';
import SelectorUniversidad from '@/presentation/components/geo/SelectorUniversidad';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import { crearSolicitud } from '@/infrastructure/services/encuentra.service';
import { fetchFiltrosCuarto } from '@/infrastructure/services/room.service';
import { leerPreferencia } from '@/infrastructure/services/geo.service';
import { LARGO_TEXTO, MONEDAS, RADIOS, distancia, limitesDeMudanza } from '@/shared/busqueda';
import { traducirTipo } from '@/shared/catalogo';
import { traducirError } from '@/shared/errores';
import { simbolo } from '@/shared/moneda';

const VACIO = {
  universidadId: '', sedeId: '', tipo: '', radio: '1000', presupuesto: '', moneda: 'PEN', fecha: '', nota: '',
};

// lo mismo que exige el servidor, dicho junto a cada campo antes de enviar
const revisar = (datos, { desde, hasta }) => {
  const errores = {};
  const presupuesto = datos.presupuesto.trim();
  if (!datos.sedeId) errores.sede = datos.universidadId ? 'faltaSoloSede' : 'faltaSede';
  if (!datos.tipo) errores.tipo = 'faltaTipo';
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(presupuesto) || Number(presupuesto) <= 0) errores.presupuesto = 'faltaPresupuesto';
  if (!datos.fecha || datos.fecha < desde || datos.fecha > hasta) errores.fecha = 'faltaFecha';
  return errores;
};

function Campo({ nombre, etiqueta, ayuda, error, children }) {
  const id = useId();
  const descrito = [ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="encuentra-campo" data-campo={nombre}>
      <label htmlFor={id}>{etiqueta}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': descrito })}
      {ayuda && <small id={`${id}-ayuda`}>{ayuda}</small>}
      {error && <p id={`${id}-error`} className="encuentra-error">{error}</p>}
    </div>
  );
}

export default function FormularioBusqueda({ alPublicar, alCancelar }) {
  const { t } = useTranslation();
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [fallo, setFallo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const formulario = useRef(null);
  const titulo = useRef(null);
  const limites = limitesDeMudanza();

  const { datos: opciones, error: sinTipos, recargar } = useConsulta(useCallback(() => fetchFiltrosCuarto(), []));

  // abierto con un boton que desaparece: el foco sigue en lo que se abrio
  const abiertoAMano = Boolean(alCancelar);
  useEffect(() => { if (abiertoAMano) titulo.current.focus(); }, [abiertoAMano]);

  // la universidad que ya guardo en su cuenta sale elegida, salvo que se adelante a elegir otra
  useEffect(() => {
    let vivo = true;
    leerPreferencia()
      .then(({ preferencia }) => {
        if (!vivo || !preferencia) return;
        setDatos((d) => (d.universidadId || d.sedeId ? d : { ...d, sedeId: String(preferencia.sede_id) }));
      })
      .catch(() => {});
    return () => { vivo = false; };
  }, []);

  const cambiar = (cambio, campo) => {
    setDatos((d) => ({ ...d, ...cambio }));
    setErrores((previos) => ({ ...previos, [campo]: undefined }));
  };
  const escribir = (campo) => (evento) => cambiar({ [campo]: evento.target.value }, campo);
  const errorDe = (campo) => errores[campo] && t(`encuentra.form.${errores[campo]}`);

  async function enviar(evento) {
    evento.preventDefault();
    if (enviando) return;
    setFallo('');
    const encontrados = revisar(datos, limites);
    setErrores(encontrados);
    const [primero] = Object.keys(encontrados);
    if (primero) {
      const controles = formulario.current.querySelectorAll(`[data-campo="${primero}"] :is(select, input)`);
      controles[encontrados.sede === 'faltaSoloSede' ? controles.length - 1 : 0]?.focus();
      return;
    }

    setEnviando(true);
    try {
      const { solicitud } = await crearSolicitud({
        universidad_id: datos.universidadId ? Number(datos.universidadId) : undefined,
        sede_id: Number(datos.sedeId),
        radio_metros: Number(datos.radio),
        presupuesto: datos.presupuesto.trim(),
        moneda: datos.moneda,
        fecha_mudanza: datos.fecha,
        tipo_cuarto: datos.tipo,
        nota: datos.nota.trim() || undefined,
      });
      alPublicar(solicitud);
    } catch (error) {
      setFallo(traducirError(error.message));
      setEnviando(false);
    }
  }

  return (
    <form ref={formulario} className="encuentra-form" onSubmit={enviar} noValidate aria-labelledby="encuentra-form-titulo">
      <h2 id="encuentra-form-titulo" ref={titulo} tabIndex={-1}>{t('encuentra.form.titulo')}</h2>

      <div className="encuentra-campo encuentra-ancho" data-campo="sede" data-falta={errores.sede}>
        <SelectorUniversidad elegirUnica universidadId={datos.universidadId} sedeId={datos.sedeId} vacio={t('encuentra.form.elige')}
          onChange={(universidadId, sedeId) => cambiar({ universidadId: String(universidadId), sedeId: String(sedeId) }, 'sede')} />
        {errores.sede && <p className="encuentra-error">{errorDe('sede')}</p>}
      </div>

      <Campo nombre="tipo" etiqueta={t('encuentra.form.tipo')} error={errorDe('tipo')}>
        {(props) => (
          <select {...props} value={datos.tipo} onChange={escribir('tipo')}>
            <option value="">{t('encuentra.form.elige')}</option>
            {(opciones?.tipos || []).map((tipo) => <option key={tipo} value={tipo}>{traducirTipo(tipo)}</option>)}
          </select>
        )}
      </Campo>

      <Campo nombre="radio" etiqueta={t('encuentra.form.radio')} ayuda={t('encuentra.form.radioAyuda')}>
        {(props) => (
          <select {...props} value={datos.radio} onChange={escribir('radio')}>
            {RADIOS.map((metros) => <option key={metros} value={metros}>{distancia(metros)}</option>)}
          </select>
        )}
      </Campo>

      <Campo nombre="presupuesto" etiqueta={t('encuentra.form.presupuesto')} ayuda={t('encuentra.form.presupuestoAyuda')} error={errorDe('presupuesto')}>
        {(props) => (
          <span className="encuentra-importe">
            <select aria-label={t('encuentra.form.moneda')} value={datos.moneda} onChange={escribir('moneda')}>
              {MONEDAS.map((moneda) => <option key={moneda} value={moneda}>{simbolo(moneda)}</option>)}
            </select>
            <input {...props} inputMode="decimal" autoComplete="off" maxLength={11} value={datos.presupuesto} onChange={escribir('presupuesto')} />
          </span>
        )}
      </Campo>

      <Campo nombre="fecha" etiqueta={t('encuentra.form.fecha')} ayuda={t('encuentra.form.fechaAyuda')} error={errorDe('fecha')}>
        {(props) => <input {...props} type="date" min={limites.desde} max={limites.hasta} value={datos.fecha} onChange={escribir('fecha')} />}
      </Campo>

      <div className="encuentra-ancho">
        <Campo nombre="nota" etiqueta={t('encuentra.form.nota')} ayuda={t('encuentra.form.notaAyuda')}>
          {(props) => <textarea {...props} rows={3} maxLength={LARGO_TEXTO} value={datos.nota} onChange={escribir('nota')} />}
        </Campo>
      </div>

      <div className="encuentra-ancho encuentra-envio">
        {sinTipos && (
          <p role="alert" className="encuentra-error">
            {t('encuentra.form.sinTipos')} <button type="button" onClick={recargar}>{t('encuentra.reintentar')}</button>
          </p>
        )}
        {fallo && <p role="alert" className="encuentra-error">{fallo}</p>}
        <div className="encuentra-acciones">
          <Button type="submit" busy={enviando}>{t(enviando ? 'encuentra.form.publicando' : 'encuentra.form.publicar')}</Button>
          {alCancelar && <Button variant="outline" onClick={alCancelar} disabled={enviando}>{t('comun.cancelar')}</Button>}
        </div>
      </div>
    </form>
  );
}
