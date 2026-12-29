import {
  IconoLuz, IconoAgua, IconoWifi, IconoSeguridad, IconoCalefaccion, IconoLimpieza, IconoGaraje,
} from '@/presentation/assets/icons/marca';

// los ids coinciden con la tabla servicio del backend
export const SERVICIOS = [
  { id: 'luz', label: 'Luz', Icono: IconoLuz },
  { id: 'agua', label: 'Agua', Icono: IconoAgua },
  { id: 'wifi', label: 'WiFi', Icono: IconoWifi },
  { id: 'seguridad', label: 'Seguridad', Icono: IconoSeguridad },
  { id: 'calefaccion', label: 'Calefacción', Icono: IconoCalefaccion },
  { id: 'limpieza', label: 'Limpieza', Icono: IconoLimpieza },
  { id: 'garage', label: 'Garage', Icono: IconoGaraje },
];

// la API devuelve los nombres en minuscula y sin tildes
export const normalizarServicio = (valor = '') =>
  valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const buscarServicio = (nombre) => {
  const clave = normalizarServicio(nombre);
  return SERVICIOS.find((s) => s.id === clave) || null;
};
