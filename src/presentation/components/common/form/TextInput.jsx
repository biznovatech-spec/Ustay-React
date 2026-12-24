import { SelectUI } from '@/presentation/components/common/ChoiceField';
import { Field } from './Field';

const CLASES = 'w-full border rounded-lg px-3 py-2';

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

export const Select = ({ label, opciones = [], placeholder = 'Seleccionar', ...props }) => (
  <Field label={label}>
    <SelectUI aria-label={label} {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {opciones.map(({ value, label: texto }) => (
        <option key={value} value={value}>
          {texto}
        </option>
      ))}
    </SelectUI>
  </Field>
);

export default TextInput;
