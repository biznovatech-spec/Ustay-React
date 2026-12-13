import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepProgress, WizardNav } from '@/presentation/components/common/form';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { useRegistroCuarto } from './register-room/useRegistroCuarto';
import {
  Intro,
  TituloDescripcion,
  Imagenes,
  Detalles,
  Costo,
  InformacionExtra,
  Servicios,
  DetalleServicios,
  Listo,
} from './register-room/pasos';

const PASOS = 8;

const RegisterRoom = ({ propiedadId }) => {
  const navegar = useNavigate();
  const { user } = useAuth();
  const [paso, setPaso] = useState(1);
  const [aceptado, setAceptado] = useState(false);
  const formulario = useRegistroCuarto(propiedadId, () => setPaso(PASOS + 1));

  const { datos, servicios, imagenes } = formulario;
  const siguiente = () => setPaso((p) => Math.min(p + 1, PASOS + 1));
  const atras = () => setPaso((p) => Math.max(p - 1, 1));

  // cada paso dice que pintar y cuando deja avanzar
  const pasos = {
    1: {
      contenido: <Intro aceptado={aceptado} onAceptar={setAceptado} />,
      listo: aceptado,
      textoSiguiente: 'Iniciar registro',
      textoAtras: 'Volver',
    },
    2: {
      contenido: <TituloDescripcion datos={datos} onCambio={formulario.cambiar} />,
      listo: Boolean(datos.title && datos.description),
    },
    3: {
      contenido: (
        <Imagenes
          imagenes={imagenes}
          onAgregar={formulario.agregarImagenes}
          onQuitar={formulario.quitarImagen}
        />
      ),
      listo: imagenes.length > 0,
    },
    4: {
      contenido: <Detalles datos={datos} onCambio={formulario.cambiar} />,
      listo: Boolean(datos.roomType && datos.dimensions && datos.floor && datos.roomNumber),
    },
    5: {
      contenido: <Costo datos={datos} onCambio={formulario.cambiar} />,
      listo: Boolean(datos.precio && datos.periodo),
    },
    6: {
      contenido: <InformacionExtra datos={datos} onCambio={formulario.cambiar} />,
      listo: Boolean(datos.extraInfo),
    },
    7: {
      contenido: <Servicios servicios={servicios} onAlternar={formulario.alternarServicio} />,
      listo: servicios.length > 0,
    },
    8: {
      contenido: (
        <DetalleServicios
          servicios={servicios}
          detalles={formulario.detallesServicio}
          onCambio={formulario.cambiarDetalle}
        />
      ),
      listo: !formulario.registrando,
      textoSiguiente: formulario.registrando ? 'Registrando...' : 'Finalizar registro',
      alEnviar: formulario.registrar,
    },
  };

  if (paso > PASOS) {
    return (
      <div className="max-w-4xl mx-auto p-4 bg-white rounded shadow">
        <Listo nombre={user?.nombre || ''} onVolver={() => navegar('/IMS/room')} />
      </div>
    );
  }

  const actual = pasos[paso];

  return (
    <div className="max-w-4xl mx-auto p-4 bg-white rounded shadow">
      <StepProgress paso={paso} total={PASOS} />
      {actual.contenido}
      {formulario.error && <p className="text-center text-red-600 text-sm mt-2">{formulario.error}</p>}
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

export default RegisterRoom;
