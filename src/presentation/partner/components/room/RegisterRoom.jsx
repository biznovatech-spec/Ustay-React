import { DatosFicha, Etiquetas } from '../DatosFicha';
import { useState } from 'react';
import PanelRegistro from '../PanelRegistro';
import { numeroValido, precioValido } from './register-room/validacion';
import { SelectorEquipamiento } from '@/presentation/components/common/Equipamiento';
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
import { tp } from '@/i18n/panel';

const etapas = ['Inicio', 'Anuncio', 'Fotos', 'Detalles', 'Precio', 'Condiciones', 'Servicios', 'Resumen'];
const PASOS = etapas.length;

const RegisterRoom = ({ propiedadId, direccion, pisos, onClose }) => {


  const [paso, setPaso] = useState(1);
  const [aceptado, setAceptado] = useState(false);
  const formulario = useRegistroCuarto(propiedadId, () => setPaso(PASOS + 1));

  const { datos, servicios, imagenes } = formulario;
  const siguiente = () => setPaso((p) => Math.min(p + 1, PASOS + 1));
  const atras = () => paso === 1 ? onClose() : setPaso((p) => Math.max(p - 1, 1));

  // cada paso dice que pintar y cuando deja avanzar
  const pasos = {
    1: {
      contenido: <Intro direccion={direccion} aceptado={aceptado} onAceptar={setAceptado} />,
      listo: aceptado,
      textoSiguiente: tp('Iniciar registro'),
      textoAtras: tp('Volver'),
    },
    2: {
      contenido: <TituloDescripcion datos={datos} onCambio={formulario.cambiar} />,
      listo: Boolean(datos.title.trim() && datos.description.trim()),
    },
    3: {
      contenido: (
        <><Imagenes
          imagenes={imagenes}
          onAgregar={formulario.agregarImagenes}
          onQuitar={formulario.quitarImagen}
        /><Etiquetas fotos={imagenes} datos={datos} cambiar={formulario.cambiar} /></>
      ),
      listo: imagenes.length > 0,
    },
    4: {
      contenido: <><Detalles pisos={pisos} datos={datos} onCambio={formulario.cambiar} /><DatosFicha grupo="espacio" datos={datos} cambiar={formulario.cambiar} servicios={servicios} /></>,
      listo: Boolean(datos.roomType && datos.dimensions.trim() && datos.floor && numeroValido(datos.roomNumber)),
    },
    5: {
      contenido: <><Costo datos={datos} onCambio={formulario.cambiar} /><DatosFicha grupo="pago" datos={datos} cambiar={formulario.cambiar} servicios={servicios} /></>,
      listo: Boolean(precioValido(datos.precio) && datos.periodo),
    },
    6: {
      contenido: <InformacionExtra datos={datos} onCambio={formulario.cambiar} />,
      listo: Boolean(datos.extraInfo.trim()),
    },
    7: {
      contenido: <><Servicios servicios={servicios} onAlternar={formulario.alternarServicio} /><DatosFicha grupo="internet" datos={datos} cambiar={formulario.cambiar} servicios={servicios} /></>,
      listo: servicios.length > 0,
    },
    8: {
      contenido: (
        <>
        <SelectorEquipamiento valores={datos.equipamiento} onChange={valor => formulario.cambiar('equipamiento', valor)} />
        <DetalleServicios datos={datos} direccion={direccion} imagenes={imagenes}
          servicios={servicios}
          detalles={formulario.detallesServicio}
          onCambio={formulario.cambiarDetalle}
        />
        </>
      ),
      listo: !formulario.registrando,
      textoSiguiente: formulario.registrando ? 'Registrando...' : tp('Finalizar registro'),
      alEnviar: formulario.registrar,
    },
  };

  return (
    <div className="px-3 py-6 sm:px-8">
      <PanelRegistro titulo={tp('Registro de cuarto')} paso={paso} etapas={etapas} actual={pasos[paso]}
        error={paso === PASOS && formulario.error} registrando={formulario.registrando} atras={atras} siguiente={siguiente}>
        <Listo titulo={datos.title} onVolver={onClose} />
      </PanelRegistro>
    </div>
  );
};

export default RegisterRoom;
