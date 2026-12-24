import { useEffect, useState } from 'react';
import { buscarServicio } from '@/shared/servicios';
import './datos-ficha.css';

const siNo = [[true, 'Sí'], [false, 'No']];
const grupos = {
  espacio: [
    ['capacidad_personas', 'Personas que pueden vivir en el cuarto', 'number'],
    ['tipo_bano', 'Baño', [['privado', 'Privado'], ['compartido', 'Compartido']]],
  ],
  pago: [
    ['moneda', 'Moneda', [['PEN', 'Soles'], ['USD', 'Dólares']]],
    ['momento_pago', 'Pago del alquiler', [['inicio', 'Al inicio del periodo'], ['fin', 'Al final del periodo']]],
    ['garantia_monto', 'Garantía', 'number'],
    ['adelanto_monto', 'Adelanto del alquiler', 'number'],
  ],
  internet: [
    ['wifi_tipo', 'WiFi', [['compartido', 'Compartido'], ['exclusivo', 'Exclusivo']]],
    ['internet_cable', 'Conexión por cable', siNo],
    ['permite_internet_propio', 'Puede instalar internet propio', siNo],
  ],
  casa: [
    ['cantidad_banos_compartidos', 'Baños compartidos', 'number'],
    ['cocina_compartida', 'Cocina compartida', siNo],
    ['permite_visitas', 'Se permiten visitas', siNo],
    ['permite_mascotas', 'Se permiten mascotas', siNo],
    ['permite_fumar', 'Se permite fumar', siNo],
    ['silencio_desde', 'Silencio desde', 'time'],
    ['silencio_hasta', 'Silencio hasta', 'time'],
  ],
};

export function camposFicha(datos, casa = false) {
  const campos = casa ? grupos.casa : [...grupos.pago, ...grupos.espacio, ...grupos.internet];
  return Object.fromEntries(campos.filter(([k]) => datos[k] !== undefined).map(([k]) => [k, datos[k]]));
}

function Opciones({ titulo, lista, valor, cambiar, fijo }) {
  return <fieldset><legend>{titulo}</legend>
    <div>{lista.map(([id, nombre]) => <button type="button" aria-pressed={valor === id} key={nombre}
      onClick={() => cambiar(valor === id && !fijo ? null : id)}>{nombre}</button>)}</div>
  </fieldset>;
}

export function DatosFicha({ grupo, datos, cambiar, servicios = [], sinCobros }) {
  return <div className="datos-ficha">
    {grupos[grupo].map(([id, titulo, tipo]) => {
      if (id === 'wifi_tipo' && !servicios.includes('wifi')) return null;
      const valor = datos[id] ?? (id === 'moneda' ? 'PEN' : '');
      if (Array.isArray(tipo)) return <Opciones key={id} titulo={titulo} valor={valor} lista={tipo}
        fijo={id === 'moneda'} cambiar={v => cambiar(id, v)} />;
      const dinero = id.endsWith('_monto');
      return <label key={id}>{titulo}{dinero && (datos.moneda === 'USD' ? ' (US$)' : ' (S/)')}
        <input type={tipo} value={valor} onChange={e => cambiar(id, e.target.value)}
          min={tipo === 'time' ? undefined : id === 'capacidad_personas' ? 1 : 0}
          step={dinero ? '0.01' : undefined} placeholder={dinero ? '0 si no se pide' : 'Sin especificar'} />
      </label>;
    })}
    {grupo === 'internet' && !sinCobros && servicios.map(id => <Opciones key={id} titulo={buscarServicio(id)?.label || id}
      lista={[[ 'incluido', 'Incluido'], ['aparte', 'Aparte'], ['consumo', 'Por consumo']]}
      valor={datos.cobros?.[id]} cambiar={v => cambiar('cobros', { ...datos.cobros, [id]: v })} />)}
  </div>;
}

function Miniatura({ archivo }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    if (typeof archivo === 'string' || !URL.createObjectURL) return;
    const url = URL.createObjectURL(archivo);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [archivo]);
  const foto = typeof archivo === 'string' ? archivo : src;
  return foto && <img src={foto} alt="" />;
}

function ordenadas(fotos, datos) {
  const orden = datos.ordenFotos || [];
  return [...orden.filter(f => fotos.includes(f)), ...fotos.filter(f => !orden.includes(f))];
}

export function Etiquetas({ fotos, datos, cambiar }) {
  const lista = ordenadas(fotos, datos);
  function mover(i, destino) {
    const copia = [...lista];
    copia.splice(destino, 0, ...copia.splice(i, 1));
    cambiar('ordenFotos', copia);
  }
  if (!fotos.length) return null;
  return <details className="etiquetas-ficha">
    <summary>Identificar ambientes · {fotos.length} fotos</summary>
    {lista.map((foto, i) => {
      const meta = datos.etiquetas?.get(foto) || {};
      const guardar = campo => e => cambiar('etiquetas', new Map(datos.etiquetas).set(foto, { ...meta, [campo]: e.target.value }));
      return <div key={i}><Miniatura archivo={foto} />
        <label>Foto {i + 1}{i === 0 && ' · Portada'}
          <input maxLength={40} placeholder="Ej. Dormitorio" value={meta.ambiente || ''} onChange={guardar('ambiente')} />
        </label>
        <label>Descripción
          <input maxLength={160} placeholder="Ej. Escritorio junto a la ventana" value={meta.descripcion || ''} onChange={guardar('descripcion')} />
        </label>
        {lista.length > 1 && <nav aria-label={'Orden de foto ' + (i + 1)}>
          <button type="button" disabled={!i} onClick={() => mover(i, i-1)}>Subir</button>
          <button type="button" disabled={i === lista.length-1} onClick={() => mover(i, i+1)}>Bajar</button>
        </nav>}
      </div>;
    })}
  </details>;
}

export function extrasCuarto(datos, fotos, servicios, urls = fotos) {
  const lista = ordenadas(fotos, datos);
  const subida = new Map(fotos.map((f, i) => [f, urls[i]]));
  return {
    ...camposFicha(datos),
    ...(servicios.includes('wifi') ? {} : { wifi_tipo: null }),
    cobros: datos.cobros || {},
    fotos: lista.map(f => subida.get(f)),
    etiquetas: lista.map(f => datos.etiquetas?.get(f) || {}),
  };
}
