import { useTranslation } from 'react-i18next';

// la caja de edicion de una fila: los campos, guardar y cancelar
export const EditForm = ({ onGuardar, onCancelar, guardando, children, textoGuardar }) => {
  const { t } = useTranslation();

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        onGuardar();
      }}
      // escapar cierra la edicion, como en cualquier caja que se abre
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') onCancelar();
      }}
      className="profile-edit"
    >
      {children}

      <div className="profile-edit-acciones">
        <button type="submit" className="profile-guardar" disabled={guardando}>
          {guardando ? t('comun.guardando') : textoGuardar || t('comun.guardar')}
        </button>
        <button type="button" className="profile-cancelar" onClick={onCancelar}>
          {t('comun.cancelar')}
        </button>
      </div>
    </form>
  );
};

export default EditForm;
