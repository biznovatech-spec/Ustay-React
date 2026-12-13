import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProperty } from '@/infrastructure/services/property.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import { StepProgress, WizardNav } from '@/presentation/components/common/form';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { Intro, Direccion, Ubicacion, Imagenes, InformacionExtra, Listo } from './register-property/pasos';

const PASOS = 5;

const RegisterProperty = ({ onClose, hasProperties }) => {
  const navegar = useNavigate();
  const { user } = useAuth();

  const [paso, setPaso] = useState(1);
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
    return navegar('/IMS/property');
  };

  const registrar = async () => {
    setRegistrando(true);
    setError('');
    try {
      const urls = await subirImagenes(imagenes);
      await createProperty({
        partner_id: user?.id || user?.usuario_id || localStorage.getItem('userId'),
        direccion: datos.direccion,
        referencia: datos.referencia,
        n_pisos: datos.pisos ? parseInt(datos.pisos, 10) : 1,
        reglas: datos.reglas,
        descripcion: '',
        foto: urls[0] || null,
        foto_2: urls[1] || null,
        foto_3: urls[2] || null,
        latitud: coords?.lat || null,
        longitud: coords?.lng || null,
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
      listo: Boolean(datos.direccion && datos.referencia),
    },
    3: {
      contenido: <Ubicacion coords={coords} onCoords={setCoords} />,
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
      contenido: <InformacionExtra datos={datos} onCambio={cambiar} />,
      listo: Boolean(datos.pisos) && !registrando,
      textoSiguiente: registrando ? 'Registrando...' : 'Finalizar registro',
      alEnviar: registrar,
    },
  };

  if (paso > PASOS) {
    const nombre = [user?.nombre, user?.apellido_pa].filter(Boolean).join(' ');
    return (
      <div className="max-w-5xl mx-auto mt-2 bg-white p-4 rounded shadow">
        <Listo nombre={nombre} onVolver={() => navegar('/IMS/property')} />
      </div>
    );
  }

  const actual = pasos[paso];

  return (
    <div className="max-w-5xl mx-auto mt-2 bg-white p-4 rounded shadow">
      <StepProgress paso={paso} total={PASOS} />
      {actual.contenido}
      {error && <div className="text-red-500 text-center mt-2">{error}</div>}
      <WizardNav
        onBack={atras}
        onNext={actual.alEnviar || siguiente}
        deshabilitado={!actual.listo}
        textoAtras={actual.textoAtras}
        textoSiguiente={actual.textoSiguiente}
      />
    </div>
  );
};

export default RegisterProperty;
