import { useState, useRef } from 'react';
import { createRoom } from '@/infrastructure/services/room.service';
import { subirImagen } from '@/infrastructure/cloudinary/upload';

import { extrasCuarto } from '../../DatosFicha';
import { tp } from '@/i18n/panel';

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
  equipamiento: {},
};

// estado y envio del asistente, aparte de la pantalla
export const useRegistroCuarto = (propiedadId, onListo) => {
  const [datos, setDatos] = useState(INICIAL);
  const [servicios, setServicios] = useState([]);
  const [detallesServicio, setDetallesServicio] = useState({});
  const [imagenes, setImagenes] = useState([]);
  const subidas = useRef(new WeakMap());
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
    if (registrando) return;
    setRegistrando(true);
    setError(null);
    try {
      // Conserva el orden y reutiliza las subidas exitosas si falla el guardado.
      const fotos = [];
      for (const archivo of imagenes) {
        if (!subidas.current.has(archivo)) {
          const url = await subirImagen(archivo);
          if (!url) throw new Error(tp('No se recibió la URL de la foto'));
          subidas.current.set(archivo, url);
        }
        fotos.push(subidas.current.get(archivo));
      }

      // solo se mandan los detalles de los servicios marcados
      const detalles = {};
      servicios.forEach((s) => {
        detalles[s] = detallesServicio[s]?.trim() || 'Sin descripción';
      });

      await createRoom({
        propiedad_id: propiedadId,
        tipo_cuarto_id: parseInt(datos.roomType, 10),
        precio: datos.precio.replace(',', '.'),
        nombre: datos.title.trim(),
        dimensiones: datos.dimensions.trim(),
        n_piso: parseInt(datos.floor, 10),
        n_cuarto: parseInt(datos.roomNumber, 10),
        periodo: datos.periodo,
        descripcion: datos.description.trim(),
        disponibilidad: 1,
        informacion_adicional: datos.extraInfo.trim(),
        ...extrasCuarto(datos, imagenes, servicios, fotos),
        servicios,
        serviceDetails: detalles,
        equipamiento: datos.equipamiento,
      });

      onListo();
    } catch (err) {
      setError(err.message || tp('No se pudo registrar el cuarto'));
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
