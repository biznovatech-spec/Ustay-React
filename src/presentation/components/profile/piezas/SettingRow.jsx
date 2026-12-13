import { useTranslation } from 'react-i18next';
import { MdEdit } from 'react-icons/md';
import { CgAddR } from 'react-icons/cg';

// una fila de ajustes: etiqueta, valor y el boton que abre su edicion
export const SettingRow = ({ etiqueta, nota, valor, vacio, onEditar, children }) => {
  const { t } = useTranslation();
  const tieneValor = Boolean(valor);

  return (
    <div className="border-b border-gray-200 py-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium text-secondary">
            {etiqueta}
            {nota && <span className="ml-1 text-sm font-normal text-gray-400">({nota})</span>}
          </p>
          {!children && (
            <p className={`mt-0.5 break-words ${tieneValor ? 'text-gray-600' : 'text-gray-400 italic'}`}>
              {tieneValor ? valor : vacio || t('comun.sinCompletar')}
            </p>
          )}
        </div>

        {onEditar && !children && (
          <button
            type="button"
            onClick={onEditar}
            className="flex shrink-0 items-center gap-1 text-sm text-primary hover:underline"
          >
            {tieneValor ? <MdEdit /> : <CgAddR />}
            {tieneValor ? t('comun.editar') : t('comun.agregar')}
          </button>
        )}
      </div>

      {children && <div className="mt-3">{children}</div>}
    </div>
  );
};

export default SettingRow;
