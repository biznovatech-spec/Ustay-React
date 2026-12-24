import { useCallback, useState } from 'react';
import { api, invalidarCache } from '@/infrastructure/http';
import { Button } from '@/presentation/components/common/Button';
import { useConsulta } from '@/presentation/hooks/useConsulta';
import EstadoCarga from './EstadoCarga';
import { acceso } from './comun';

// ocultar no borra: el testimonio se puede volver a mostrar cuando haga falta
export default function Testimonios() {
  const consulta = useConsulta(useCallback(() => api.get('/testimonio/todos', acceso), []));
  const [estado, setEstado] = useState({});
  const testimonios = consulta.datos?.testimonios;
  async function cambiar({ testimonio_id: id, nombre, visible }) {
    if (estado.ocupado) return;
    setEstado({ ocupado: true });
    try {
      await api.put('/testimonio/' + id, { visible: !visible }, acceso);
      invalidarCache('testimonios');
      consulta.setDatos(previos => ({ ...previos, testimonios: previos.testimonios.map(t => t.testimonio_id === id ? { ...t, visible: !visible } : t) }));
      setEstado({ aviso: 'El testimonio de ' + nombre + (visible ? ' ya no sale en la portada.' : ' ya sale en la portada.') });
    } catch (error) { setEstado({ error: error.message }); }
  }
  if (consulta.cargando || consulta.error || !testimonios) return <EstadoCarga consulta={consulta} />;
  return <section className="space-y-4">
    {estado.aviso && <p role="status">{estado.aviso}</p>}
    {estado.error && <p role="alert" className="text-red-700">{estado.error}</p>}
    {!testimonios.length && <p>No hay testimonios.</p>}
    {testimonios.map(t => <article key={t.testimonio_id} className="flex flex-wrap items-start justify-between gap-4 p-5">
      <div className="min-w-0 flex-1 basis-72">
        <h3 className="flex flex-wrap items-center gap-3 font-semibold">{t.nombre}
          <span className={'ims-estado ims-estado-' + (t.visible ? 'si' : 'neutro')}>{t.visible ? 'En la portada' : 'Oculto'}</span></h3>
        <p className="text-sm text-slate-600">{t.cargo}</p>
        <p className="mt-2 max-w-[72ch] break-words">{t.testimonio}</p>
      </div>
      <Button variant="outline" disabled={estado.ocupado} aria-label={(t.visible ? 'Ocultar' : 'Mostrar') + ' el testimonio de ' + t.nombre} onClick={() => cambiar(t)}>
        {t.visible ? 'Ocultar' : 'Mostrar'}</Button>
    </article>)}
  </section>;
}
