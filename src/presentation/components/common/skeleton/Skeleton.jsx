// bloque gris con pulso: la pieza base de todos los esqueletos
export const Skeleton = ({ className = '' }) => (
  <span
    aria-hidden='true'
    className={`block bg-gray-200 motion-safe:animate-pulse rounded-lg ${className}`}
  />
);

// envoltura que anuncia a lectores de pantalla que algo esta cargando
export const SkeletonArea = ({ label = 'Cargando contenido', children }) => (
  <div role='status' aria-busy='true' aria-label={label}>
    {children}
    <span className='sr-only'>{label}</span>
  </div>
);

export default Skeleton;
