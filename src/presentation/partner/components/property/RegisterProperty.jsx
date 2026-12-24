import { DatosFicha, camposFicha } from '../DatosFicha';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProperty } from '@/infrastructure/services/property.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';
import PanelRegistro from '../PanelRegistro';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { Intro, Direccion, Ubicacion, Imagenes, InformacionExtra, Listo } from './register-property/pasos';
import { tp } from '@/i18n/panel';

const etapas = ['Inicio', 'Dirección', 'Mapa', 'Fotos', 'Detalles'];
const PASOS = etapas.length;

const RegisterProperty = ({ onClose, hasProperties }) => {
  const navegar = useNavigate();
  const { user } = useAuth();

  const [paso, cambiarPaso] = useState(1);
  const setPaso = (valor) => {
    setError('');
    cambiarPaso(valor);
  };
  const [aceptado, setAceptado] = useState(false);
  const [coords, setCoords] = useState(null);
  const [imagenes, setImagenes] = useState([]);
  const [datos, setDatos] = useState({ nombre: '', direccion: '', referencia: '', pisos: '', reglas: '' });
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
        nombre: datos.nombre.trim(),
        direccion: datos.direccion.trim(),
        referencia: datos.referencia.trim(),
        n_pisos: datos.pisos ? parseInt(datos.pisos, 10) : 1,
        reglas: datos.reglas,
        ...camposFicha(datos, true),
        descripcion: '',
        foto: urls[0] || null,
        foto_2: urls[1] || null,
        foto_3: urls[2] || null,
        latitud: coords?.lat ?? null,
        longitud: coords?.lng ?? null,
      });
      setPaso(PASOS + 1);
    } catch (err) {
      setError(err.message || tp('Error al registrar la propiedad. Intenta de nuevo.'));
    } finally {
      setRegistrando(false);
    }
  };

  const pasos = {
    1: {
      contenido: <Intro aceptado={aceptado} onAceptar={setAceptado} />,
      listo: aceptado,
      textoAtras: tp('Volver'),
      textoSiguiente: tp('Iniciar registro'),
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
      contenido: <><InformacionExtra cantidad={imagenes.length} coords={coords} datos={datos} onCambio={cambiar} /><DatosFicha grupo="casa" datos={datos} cambiar={cambiar} /></>,
      listo: Boolean(datos.pisos) && !registrando,
      textoSiguiente: registrando ? 'Registrando...' : tp('Finalizar registro'),
      alEnviar: registrar,
    },
  };

  return (
    <PanelRegistro titulo={tp('Registro de propiedad')} paso={paso} etapas={etapas} actual={pasos[paso]}
      error={error} registrando={registrando} atras={atras} siguiente={siguiente}>
      <div className="px-5"><Listo nombre={user?.nombre} onVolver={onClose} /></div>
    </PanelRegistro>
  );
};

export default RegisterProperty;
