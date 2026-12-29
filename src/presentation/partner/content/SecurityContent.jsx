import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { useCallback, useState } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiClock, FiFileText, FiPlus, FiSearch, FiShield, FiTrash2, FiUser, FiX } from 'react-icons/fi';
import Alert from '@/presentation/components/common/Alert';
import { Paginator } from '@/presentation/components/common/Paginator';
import { usePaginado } from '@/presentation/hooks/usePaginado';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import {
  eliminarVerificacion, fetchResumenVerificaciones, fetchVerificaciones, solicitarVerificacion,
} from '@/infrastructure/services/verification.service';
import ConfirmModal from '../components/ConfirmModal';
import '../ims.css';

const POR_PAGINA = 8;

// cada estado se dice con palabra, color y forma, no solo con color
const ESTADOS = {
  pendiente: { texto: 'En revisión', clase: 'ims-estado-espera', Icono: FiClock },
  sin_hallazgos: { texto: 'Sin hallazgos', clase: 'ims-estado-si', Icono: FiCheckCircle },
  con_hallazgos: { texto: 'Con hallazgos', clase: 'ims-estado-no', Icono: FiAlertTriangle },
};

const fecha = (iso) =>
  iso ? new Date(iso).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

function Contador({ Icono, titulo, valor, tono }) {
  return (
    <div className={'ims-verifica-contador ' + (tono || '')}>
      <span><Icono size={18} /></span>
      <div>
        <p>{titulo}</p>
        <strong>{valor ?? '—'}</strong>
      </div>
    </div>
  );
}

function Formulario({ cerrar, alGuardar }) {
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    if (ocupado) return;
    const valores = Object.fromEntries(new FormData(evento.currentTarget));
    setOcupado(true);
    setError('');
    try {
      await solicitarVerificacion(valores);
      alGuardar();
    } catch (fallo) {
      setError(fallo.message || 'No se pudo enviar la consulta');
      setOcupado(false);
    }
  }

  return (
    <form className="ims-verifica-form" onSubmit={enviar}>
      <h2><FiUser />Datos del postulante</h2>
      <p className="ims-verifica-nota">
        Pide su documento antes de escribirlo. La consulta queda registrada a tu nombre.
      </p>
      <div className="ims-verifica-campos">
        <label>Nombre<input name="nombre" required maxLength={60} autoComplete="off" /></label>
        <label>Apellidos<input name="apellido" required maxLength={60} autoComplete="off" /></label>
        <label>DNI<input name="dni" required inputMode="numeric" pattern="[0-9]{8}" maxLength={8} placeholder="8 dígitos" autoComplete="off" /></label>
        <label>Teléfono<input name="telefono" inputMode="tel" maxLength={20} autoComplete="off" /></label>
        <label className="ims-verifica-ancho">Correo<input name="correo" type="email" maxLength={120} autoComplete="off" /></label>
      </div>
      {error && <p role="alert" className="ims-verifica-error">{error}</p>}
      <div className="ims-verifica-acciones">
        <button type="submit" className="ui-button" disabled={ocupado}>
          {ocupado ? 'Enviando…' : 'Enviar consulta'}
        </button>
        <button type="button" data-variant="outline" className="ui-button" onClick={cerrar}>Cancelar</button>
      </div>
    </form>
  );
}

export default function SecurityContent() {
  const [estado, setEstado] = useState('');
  const [formulario, abrirFormulario] = useState(false);
  const [porBorrar, marcarBorrado] = useState(null);
  const [aviso, avisar] = useState('');

  const consultar = useCallback((parametros) => fetchVerificaciones({ ...parametros, estado }), [estado]);
  const { datos, paginacion, irAPagina, cargando, error, recargar } = usePaginado(consultar, { porPagina: POR_PAGINA });

  const pedirResumen = useCallback(() => fetchResumenVerificaciones(), []);
  const { datos: resumenDatos, recargar: recargarResumen } = useConsulta(pedirResumen);
  const resumen = resumenDatos?.resumen;

  const lista = datos?.verificaciones || [];

  function refrescar(mensaje) {
    avisar(mensaje);
    recargar();
    recargarResumen();
  }

  async function borrar() {
    const id = porBorrar.verificacion_id;
    marcarBorrado(null);
    await eliminarVerificacion(id);
    refrescar('Consulta eliminada');
  }

  return (
    <main className="ims-verifica">
      {aviso && <Alert message={aviso} onClose={() => avisar('')} />}

      <header className="ims-verifica-cabecera">
        <div>
          <h1>Antecedentes del inquilino</h1>
          <p className="ims-verifica-bajada">
            Consulta los antecedentes de quien quiere alquilar tu cuarto antes de entregarle la llave.
          </p>
        </div>
        {!formulario && (
          <button className="ui-button ims-verifica-nueva" onClick={() => abrirFormulario(true)}>
            <FiPlus />Nueva consulta
          </button>
        )}
      </header>

      <section className="ims-verifica-contadores">
        <Contador Icono={FiFileText} titulo="Consultas" valor={resumen?.total} />
        <Contador Icono={FiClock} titulo="En revisión" valor={resumen?.pendientes} tono="ims-tono-espera" />
        <Contador Icono={FiCheckCircle} titulo="Sin hallazgos" valor={resumen?.limpias} tono="ims-tono-si" />
        <Contador Icono={FiAlertTriangle} titulo="Con hallazgos" valor={resumen?.con_hallazgos} tono="ims-tono-no" />
      </section>

      {formulario && (
        <Formulario
          cerrar={() => abrirFormulario(false)}
          alGuardar={() => { abrirFormulario(false); refrescar('Consulta enviada. Te avisamos cuando haya resultado.'); }}
        />
      )}

      <section className="ims-tabla ims-verifica-tabla">
        <div className="ims-verifica-filtro">
          <h2>Consultas realizadas</h2>
          <label>
            <span className="sr-only">Filtrar por estado</span>
            <SelectUI aria-label="Filtrar por estado" value={estado} onChange={(evento) => { setEstado(evento.target.value); irAPagina(1); }}>
              <option value="">Todos los estados</option>
              <option value="pendiente">En revisión</option>
              <option value="sin_hallazgos">Sin hallazgos</option>
              <option value="con_hallazgos">Con hallazgos</option>
            </SelectUI>
          </label>
        </div>

        {cargando ? <p role="status" className="ims-verifica-vacio">Cargando consultas…</p>
          : error ? <p role="alert" className="ims-verifica-vacio">No se pudieron cargar tus consultas. <button onClick={recargar} className="underline">Reintentar</button></p>
          : !lista.length ? (
            <div className="ims-verifica-vacio">
              <FiSearch size={26} />
              <p>{estado ? 'No hay consultas con ese estado.' : 'Todavía no has consultado a nadie.'}</p>
            </div>
          ) : (
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Consultas de antecedentes">
              <table>
                <caption className="sr-only">Consultas de antecedentes</caption>
                <thead>
                  <tr>
                    <th scope="col">Postulante</th><th scope="col">DNI</th><th scope="col">Contacto</th>
                    <th scope="col">Cuarto</th><th scope="col">Solicitada</th><th scope="col">Estado</th><th scope="col">Opciones</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((fila) => {
                    const { texto, clase, Icono } = ESTADOS[fila.estado] || ESTADOS.pendiente;
                    return (
                      <tr key={fila.verificacion_id}>
                        <td>
                          <strong className="block font-medium">{fila.nombre} {fila.apellido}</strong>
                          {fila.notas && <small className="ims-verifica-notas">{fila.notas}</small>}
                        </td>
                        <td>{fila.dni}</td>
                        <td>{fila.telefono || fila.correo || '—'}</td>
                        <td>{fila.nombre_cuarto || '—'}</td>
                        <td>{fecha(fila.fecha_solicitud)}</td>
                        <td><span className={'ims-estado ' + clase}><Icono size={14} />{texto}</span></td>
                        <td>
                          <button className="ims-accion" aria-label={'Eliminar la consulta de ' + fila.nombre}
                            onClick={() => marcarBorrado(fila)}><FiTrash2 size={16} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <Paginator paginacion={paginacion} onPageChange={irAPagina} />
            </div>
          )}
      </section>

      <p className="ims-verifica-pie">
        <FiShield />
        Usa esta consulta solo para decidir un alquiler. Guardas datos de otra persona: no los compartas
        ni los uses para nada más.
      </p>

      {porBorrar && (
        <ConfirmModal
          visible
          title="Eliminar la consulta"
          message={'Se borrará la consulta de ' + porBorrar.nombre + ' ' + porBorrar.apellido + '. No se puede deshacer.'}
          confirmLabel="Eliminar"
          onConfirm={borrar}
          onClose={() => marcarBorrado(null)}
        />
      )}
    </main>
  );
}
