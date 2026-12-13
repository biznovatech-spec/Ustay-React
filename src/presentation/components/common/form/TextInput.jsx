import { Field } from './Field';

const CLASES = 'w-full border rounded px-3 py-2';

export const TextInput = ({ label, className = '', ...props }) => (
  <Field label={label}>
    <input className={`${CLASES} ${className}`} {...props} />
  </Field>
);

export const TextArea = ({ label, rows = 5, className = '', ...props }) => (
  <Field label={label}>
    <textarea rows={rows} className={`${CLASES} ${className}`} {...props} />
  </Field>
);

export const Select = ({ label, opciones = [], placeholder = 'Seleccionar', className = '', ...props }) => (
  <Field label={label}>
    <select className={`${CLASES} ${className}`} {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {opciones.map(({ value, label: texto }) => (
        <option key={value} value={value}>
          {texto}
        </option>
      ))}
    </select>
  </Field>
);

export default TextInput;
