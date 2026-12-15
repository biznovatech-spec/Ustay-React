import { useTranslation } from 'react-i18next';
import { MdEdit } from 'react-icons/md';
import { CgAddR } from 'react-icons/cg';

// una fila de ajustes: etiqueta, valor y el boton que abre su edicion
export const SettingRow = ({ etiqueta, nota, valor, vacio, onEditar, children }) => {
  const { t } = useTranslation();
  const tieneValor = Boolean(valor);

  return (
    <div className={`profile-row ${children ? 'profile-row-editando' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="profile-label">
            {etiqueta}
            {nota && <span className="ml-1">({nota})</span>}
          </p>
          {!children && (
            <p className={`profile-value break-words ${tieneValor ? '' : 'profile-empty'}`}>
              {tieneValor ? valor : vacio || t('comun.sinCompletar')}
            </p>
          )}
        </div>

        {onEditar && !children && (
          <button
            type="button"
            onClick={onEditar}
            className="profile-action shrink-0"
          >
            {tieneValor ? <MdEdit /> : <CgAddR />}
            {tieneValor ? t('comun.editar') : t('comun.agregar')}
          </button>
        )}
      </div>

      {children}
    </div>
  );
};

export default SettingRow;
