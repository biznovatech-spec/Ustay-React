// etiqueta y campo, el envoltorio que repiten todos los formularios
export const Field = ({ label, children, className = '' }) => (
  <div className={`mb-4 ${className}`}>
    {label && <label className="block mb-1 font-medium">{label}</label>}
    {children}
  </div>
);

export default Field;
