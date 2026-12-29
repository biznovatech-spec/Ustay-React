import { useTranslation } from 'react-i18next';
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

export const Select = ({ label, opciones = [], placeholder, ...props }) => {
  const { t } = useTranslation();
  const vacio = placeholder ?? t('comun.seleccionar');
  return <Field label={label}>
    <SelectUI aria-label={label} {...props}>
      {vacio && <option value="">{vacio}</option>}
      {opciones.map(({ value, label: texto }) => (
        <option key={value} value={value}>
          {texto}
        </option>
      ))}
    </SelectUI>
  </Field>;
};

export default TextInput;
