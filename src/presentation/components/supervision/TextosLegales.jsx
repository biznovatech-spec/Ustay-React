import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/infrastructure/http';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import EstadoCarga from './EstadoCarga';
import PublicarTexto from './PublicarTexto';
import { acceso, dia } from './comun';
import { tp } from '@/i18n/panel';

// los textos pesan: se cargan solo al abrir esta pantalla
const pedirPaginas = () => import('@/presentation/modelo/paginas.json').then(m => m.default);
const CLASES = { terminos: 'Hay que aceptarlo', informativo: 'Solo informa', consentimiento: 'Opcional' };

const BORRADOR = ['Borrador', 'espera'], VIGENTE = ['Vigente', 'si'], REEMPLAZADO = ['Reemplazado', 'neutro'];

// la mas reciente publicada de cada tipo es la vigente; las demas quedan como historia
function estadoDe(documento, documentos) {
  if (!documento.vigente_desde) return BORRADOR;
  const vigente = documentos.filter(d => d.tipo === documento.tipo && d.vigente_desde)
    .sort((a, b) => new Date(b.vigente_desde) - new Date(a.vigente_desde) || b.documento_id - a.documento_id)[0];
  return vigente === documento ? VIGENTE : REEMPLAZADO;
}

export default function TextosLegales() {
  const consulta = useConsulta(useCallback(() => api.get('/legal/documentos', acceso), []));
  const { datos: paginas } = useConsulta(pedirPaginas);
  const [aviso, avisar] = useState('');
  const documentos = consulta.datos?.documentos;
  if (consulta.cargando || consulta.error || !documentos) return <EstadoCarga consulta={consulta} />;
  return <section className="space-y-5">
    {aviso && <p role="status">{aviso}</p>}
    {documentos.length > 0 && !documentos.some(d => d.vigente_desde) &&
      <p className="ims-superficie p-5">{tp('Todos los textos siguen en borrador, así que todavía no se le exige aceptarlos a nadie.')}</p>}
    {documentos.length ? <div className="ims-tabla ims-tabla-media"><div className="overflow-x-auto" role="region" aria-label={tp('Textos legales')} tabIndex={0}>
      <table>
        <thead><tr>
          <th scope="col">{tp('Texto')}</th><th scope="col">{tp('Versión')}</th><th scope="col">{tp('Estado')}</th><th scope="col">{tp('Publicado')}</th>
          <th scope="col">{tp('Aceptación')}</th><th scope="col" className="ims-tabla-cifra">{tp('Aceptaciones')}</th>
        </tr></thead>
        <tbody>{documentos.map(d => {
          const [nombre, tono] = estadoDe(d, documentos);
          return <tr key={d.documento_id}>
            <td><Link className="font-medium hover:underline" to={d.ruta}>{d.titulo}</Link></td>
            <td>{d.version}</td>
            <td><span className={'ims-estado ims-estado-' + tono}>{tp(nombre)}</span></td>
            <td>{d.vigente_desde ? dia(d.vigente_desde) : '—'}</td>
            <td>{tp(CLASES[d.clase] ?? d.clase)}</td>
            <td className="ims-tabla-cifra">{d.aceptaciones}</td>
          </tr>;
        })}</tbody>
      </table>
    </div></div> : <p role="status">{tp('No hay textos legales registrados.')}</p>}
    {paginas && <PublicarTexto paginas={paginas} documentos={documentos} alPublicar={mensaje => { avisar(mensaje); consulta.recargar(); }} />}
  </section>;
}
