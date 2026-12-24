import { SERVICIOS, buscarServicio } from '@/shared/servicios';
import { tp } from '@/i18n/panel';

const COBROS = [['incluido', 'Incluido en el precio'], ['aparte', 'Se paga aparte'], ['consumo', 'Según consumo']];

// una linea por servicio: si lo hay, como se cobra y lo que convenga aclarar
export default function ServiciosCuarto({ elegidos, alternar, cobros = {}, cobrar, detalles, detallar }) {
  const otros = elegidos.filter(id => !buscarServicio(id)).map(id => ({ id, label: id.charAt(0).toUpperCase() + id.slice(1) }));
  return <ul className="ims-servicios">{[...SERVICIOS, ...otros].map(({ id, label, Icono }) => {
    const activo = elegidos.includes(id);
    return <li key={id} data-activo={activo || undefined}>
      <button type="button" aria-pressed={activo} onClick={() => alternar(id)}>{Icono && <Icono aria-hidden="true" />}{tp(label)}</button>
      {activo && <>
        <select aria-label={tp('Cómo se cobra: {{servicio}}', { servicio: tp(label) })} value={cobros[id] ?? ''} onChange={e => cobrar(id, e.target.value || null)}>
          <option value="">{tp('Cobro sin especificar')}</option>
          {COBROS.map(([valor, nombre]) => <option key={valor} value={valor}>{tp(nombre)}</option>)}
        </select>
        <input type="text" aria-label={tp('Detalle: {{servicio}}', { servicio: tp(label) })} placeholder={tp('Detalle opcional')} value={detalles[id] ?? ''} onChange={e => detallar(id, e.target.value)} />
      </>}
    </li>;
  })}</ul>;
}
