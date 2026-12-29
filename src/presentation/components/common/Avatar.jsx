import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const TAMANOS = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-12 h-12 text-base',
  lg: 'w-24 h-24 text-2xl',
  xl: 'w-32 h-32 text-3xl',
};

// la inicial del nombre y la del primer apellido, o la del correo si no hay nombre
export const inicialesDe = (nombre = '', apellido = '', correo = '') => {
  const letras = `${nombre.trim().charAt(0)}${apellido.trim().charAt(0)}`.trim();
  if (letras) return letras.toUpperCase();
  return (correo.trim().charAt(0) || 'U').toUpperCase();
};

// el mismo nombre siempre recibe el mismo fondo, y solo de la paleta de la marca
const FONDOS = ['bg-secondary', 'bg-primary'];

const fondoDe = (semilla = '') => {
  const suma = [...semilla].reduce((total, letra) => total + letra.charCodeAt(0), 0);
  return FONDOS[suma % FONDOS.length];
};

// foto si la hay; si no, las iniciales sobre un color fijo
export const Avatar = ({
  nombre = '',
  apellido = '',
  correo = '',
  foto = '',
  tamano = 'md',
  className = '',
}) => {
  const { t } = useTranslation();
  const [fallo, setFallo] = useState(false);
  const quien = nombre || correo || t('comun.usuario');
  const iniciales = inicialesDe(nombre, apellido, correo);
  const medidas = TAMANOS[tamano] || TAMANOS.md;

  if (foto && !fallo) {
    return (
      <img
        src={foto}
        alt={t('comun.fotoDe', { quien })}
        onError={() => setFallo(true)}
        className={`${medidas} rounded-full object-cover bg-gray-100 ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={t('comun.inicialesDe', { quien })}
      className={`${medidas} ${fondoDe(nombre || correo)} rounded-full text-white font-semibold flex items-center justify-center select-none ${className}`}
    >
      {iniciales}
    </span>
  );
};

export default Avatar;
