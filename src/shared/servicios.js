import { FaBolt, FaTint, FaWifi, FaLock, FaFire, FaBroom, FaCar } from 'react-icons/fa';

// los ids coinciden con la tabla servicio del backend
export const SERVICIOS = [
  { id: 'luz', label: 'Luz', Icono: FaBolt },
  { id: 'agua', label: 'Agua', Icono: FaTint },
  { id: 'wifi', label: 'WiFi', Icono: FaWifi },
  { id: 'seguridad', label: 'Seguridad', Icono: FaLock },
  { id: 'calefaccion', label: 'Calefacción', Icono: FaFire },
  { id: 'limpieza', label: 'Limpieza', Icono: FaBroom },
  { id: 'garage', label: 'Garage', Icono: FaCar },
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
