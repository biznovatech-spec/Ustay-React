import { useState } from 'react';
import { createRoom } from '@/infrastructure/services/room.service';
import { subirImagenes } from '@/infrastructure/cloudinary/upload';

const INICIAL = {
  title: '',
  description: '',
  roomType: '',
  dimensions: '',
  floor: '',
  roomNumber: '',
  extraInfo: '',
  precio: '',
  periodo: 'Mensual',
};

// estado y envio del asistente, aparte de la pantalla
export const useRegistroCuarto = (propiedadId, onListo) => {
  const [datos, setDatos] = useState(INICIAL);
  const [servicios, setServicios] = useState([]);
  const [detallesServicio, setDetallesServicio] = useState({});
  const [imagenes, setImagenes] = useState([]);
  const [registrando, setRegistrando] = useState(false);
  const [error, setError] = useState(null);

  const cambiar = (campo, valor) => setDatos((prev) => ({ ...prev, [campo]: valor }));

  const alternarServicio = (servicio) =>
    setServicios((prev) =>
      prev.includes(servicio) ? prev.filter((s) => s !== servicio) : [...prev, servicio]
    );

  const cambiarDetalle = (servicio, valor) =>
    setDetallesServicio((prev) => ({ ...prev, [servicio]: valor }));

  const agregarImagenes = (archivos) => setImagenes((prev) => [...prev, ...archivos]);
  const quitarImagen = (indice) => setImagenes((prev) => prev.filter((_, i) => i !== indice));

  const registrar = async () => {
    setRegistrando(true);
    setError(null);
    try {
      const fotos = await subirImagenes(imagenes);

      // solo se mandan los detalles de los servicios marcados
      const detalles = {};
      servicios.forEach((s) => {
        detalles[s] = detallesServicio[s] || 'Sin descripción';
      });

      await createRoom({
        propiedad_id: propiedadId,
        tipo_cuarto_id: parseInt(datos.roomType, 10),
        precio: datos.precio,
        nombre: datos.title,
        dimensiones: datos.dimensions,
        n_piso: parseInt(datos.floor, 10),
        n_cuarto: parseInt(datos.roomNumber, 10),
        periodo: datos.periodo,
        descripcion: datos.description,
        disponibilidad: 1,
        informacion_adicional: datos.extraInfo,
        fotos,
        servicios,
        serviceDetails: detalles,
      });

      onListo();
    } catch (err) {
      setError(err.message || 'No se pudo registrar el cuarto');
    } finally {
      setRegistrando(false);
    }
  };

  return {
    datos,
    cambiar,
    servicios,
    alternarServicio,
    detallesServicio,
    cambiarDetalle,
    imagenes,
    agregarImagenes,
    quitarImagen,
    registrando,
    error,
    registrar,
  };
};
