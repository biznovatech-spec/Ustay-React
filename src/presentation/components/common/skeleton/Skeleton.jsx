import { useTranslation } from 'react-i18next';

// bloque gris con pulso: la pieza base de todos los esqueletos
export const Skeleton = ({ className = '' }) => (
  <span
    aria-hidden='true'
    className={`block bg-gray-200 motion-safe:animate-pulse rounded-lg ${className}`}
  />
);

// envoltura que anuncia a lectores de pantalla que algo esta cargando
export const SkeletonArea = ({ label, children }) => {
  const { t } = useTranslation();
  const texto = label ?? t('comun.cargando');
  return (
    <div role='status' aria-busy='true' aria-label={texto} className='silueta'>
      {children}
      <span className='sr-only'>{texto}</span>
    </div>
  );
};

// para listas y bloques sin silueta propia: unas cuantas filas
export const SkeletonFilas = ({ label, filas = 3, alto = 'h-14', className = '' }) => (
  <SkeletonArea label={label}>
    <div className={`grid gap-3 ${className}`}>
      {Array.from({ length: filas }, (_, i) => <Skeleton key={i} className={`w-full ${alto}`} />)}
    </div>
  </SkeletonArea>
);

export default Skeleton;
