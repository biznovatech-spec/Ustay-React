import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProperty } from '@/infrastructure/services/property.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import { FiCheck, FiArrowRight, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { Intro, Direccion, Ubicacion, Imagenes, InformacionExtra, Listo } from './register-property/pasos';

const etapas = ['Inicio', 'Dirección', 'Mapa', 'Fotos', 'Detalles'];
const PASOS = etapas.length;

function Progreso({ paso }) {
  return (
    <ol className="flex items-start border-b border-gray-200 px-2 py-5 sm:px-8 sm:py-6" aria-label="Progreso del registro">
      {etapas.map((titulo, i) => {
        const numero = i + 1;
        return (
          <li key={titulo} aria-current={paso === numero ? 'step' : undefined}
            className="relative flex flex-1 flex-col items-center gap-2">
            {numero < PASOS && <span aria-hidden className={'absolute left-[calc(50%+20px)] top-4 h-0.5 w-[calc(100%-40px)] ' + (numero < paso ? 'bg-primary' : 'bg-gray-200')} />}
            <span className={'grid size-8 place-items-center rounded-full text-sm font-bold ' + (numero === paso
              ? 'bg-secondary text-white ring-2 ring-primary ring-offset-2'
              : numero < paso ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-500')}>
              {numero < paso ? <FiCheck aria-label="Completado" /> : numero}
            </span>
            <span className={'text-[11px] sm:text-sm ' + (paso === numero ? 'font-bold text-orange-800' : 'font-medium text-slate-600')}>{titulo}</span>
          </li>
        );
      })}
    </ol>
  );
}

const RegisterProperty = ({ onClose, hasProperties }) => {
  const navegar = useNavigate();
  const { user } = useAuth();

  const [paso, cambiarPaso] = useState(1);
  const panel = useRef(null);
  const pasoPrevio = useRef(paso);
  const setPaso = (valor) => {
    setError('');
    cambiarPaso(valor);
  };
  useEffect(() => {
    if (pasoPrevio.current === paso) return;
    pasoPrevio.current = paso;
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView?.({ block: 'start' });
  }, [paso]);
  const [aceptado, setAceptado] = useState(false);
  const [coords, setCoords] = useState(null);
  const [imagenes, setImagenes] = useState([]);
  const [datos, setDatos] = useState({ direccion: '', referencia: '', pisos: '', reglas: '' });
  const [registrando, setRegistrando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (campo, valor) => setDatos((prev) => ({ ...prev, [campo]: valor }));
  const siguiente = () => setPaso((p) => Math.min(p + 1, PASOS + 1));

  // desde el primer paso, volver cierra el formulario si ya hay propiedades
  const atras = () => {
    if (paso > 1) return setPaso(paso - 1);
    if (hasProperties && typeof onClose === 'function') return onClose();
    return navegar('/IMS/dashboard');
  };

  const registrar = async () => {
    setRegistrando(true);
    setError('');
    try {
      const urls = await subirImagenes(imagenes);
      await createProperty({
        partner_id: user?.id || user?.usuario_id || localStorage.getItem('userId'),
        direccion: datos.direccion.trim(),
        referencia: datos.referencia.trim(),
        n_pisos: datos.pisos ? parseInt(datos.pisos, 10) : 1,
        reglas: datos.reglas,
        descripcion: '',
        foto: urls[0] || null,
        foto_2: urls[1] || null,
        foto_3: urls[2] || null,
        latitud: coords?.lat ?? null,
        longitud: coords?.lng ?? null,
      });
      setPaso(PASOS + 1);
    } catch (err) {
      console.error(err);
      setError('Error al registrar la propiedad. Intenta de nuevo.');
    } finally {
      setRegistrando(false);
    }
  };

  const pasos = {
    1: {
      contenido: <Intro aceptado={aceptado} onAceptar={setAceptado} />,
      listo: aceptado,
      textoAtras: 'Volver',
      textoSiguiente: 'Iniciar registro',
    },
    2: {
      contenido: <Direccion datos={datos} onCambio={cambiar} />,
      listo: Boolean(datos.direccion.trim() && datos.referencia.trim()),
    },
    3: {
      contenido: <Ubicacion direccion={datos.direccion} coords={coords} onCoords={setCoords} />,
      listo: true,
    },
    4: {
      contenido: (
        <Imagenes
          imagenes={imagenes}
          onAgregar={(archivos) => setImagenes((prev) => [...prev, ...archivos])}
          onQuitar={(i) => setImagenes((prev) => prev.filter((_, idx) => idx !== i))}
        />
      ),
      listo: imagenes.length > 0,
    },
    5: {
      contenido: <InformacionExtra cantidad={imagenes.length} coords={coords} datos={datos} onCambio={cambiar} />,
      listo: Boolean(datos.pisos) && !registrando,
      textoSiguiente: registrando ? 'Registrando...' : 'Finalizar registro',
      alEnviar: registrar,
    },
  };

  const actual = pasos[paso];
  return (
    <section ref={panel} tabIndex={-1} aria-label="Registro de propiedad"
      className="mx-auto max-w-5xl scroll-mt-4 rounded-2xl border border-gray-200 bg-white text-secondary shadow-sm outline-none">
      {actual ? <>
        <Progreso paso={paso} />
        <div className="px-5 py-6 sm:px-10 sm:py-8">
          <p aria-live="polite" className="mb-2 text-xs font-bold uppercase tracking-widest text-orange-800">Paso {paso} de {PASOS}</p>
          {actual.contenido}
          {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-4 py-5 text-sm font-bold sm:px-10">
          <button type="button" disabled={registrando} onClick={atras} className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-3 hover:bg-gray-50 sm:px-5">
            <FiArrowLeft /> {actual.textoAtras || 'Atrás'}
          </button>
          <button type="button" disabled={!actual.listo || registrando} onClick={actual.alEnviar || siguiente}
            className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-3 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-600 sm:px-6">
            {actual.textoSiguiente || 'Continuar'} <FiArrowRight />
          </button>
        </footer>
      </> : <div className="px-5"><Listo nombre={user?.nombre} onVolver={onClose} /></div>}
    </section>
  );
};

export default RegisterProperty;
