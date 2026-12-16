import { useTranslation } from 'react-i18next';
import { MdCheck, MdClose } from 'react-icons/md';

// la edicion de una fila. Con un solo campo se queda en la misma linea para no
// mover lo de abajo; los formularios con su propio texto de accion siguen apilados
export const EditForm = ({ onGuardar, onCancelar, guardando, children, textoGuardar }) => {
  const { t } = useTranslation();
  const enLinea = !textoGuardar;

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
      className={`profile-edit ${enLinea ? 'profile-edit-linea' : ''}`}
    >
      <div className="profile-edit-campos">{children}</div>

      <div className="profile-edit-acciones">
        {enLinea ? (
          <>
            <button
              type="submit"
              className="profile-boton-icono profile-boton-icono-ok"
              disabled={guardando}
              title={t('comun.guardar')}
              aria-label={t('comun.guardar')}
            >
              <MdCheck />
            </button>
            <button
              type="button"
              className="profile-boton-icono profile-boton-icono-no"
              onClick={onCancelar}
              title={t('comun.cancelar')}
              aria-label={t('comun.cancelar')}
            >
              <MdClose />
            </button>
          </>
        ) : (
          <>
            <button type="submit" className="profile-guardar" disabled={guardando}>
              {guardando ? t('comun.guardando') : textoGuardar}
            </button>
            <button type="button" className="profile-cancelar" onClick={onCancelar}>
              {t('comun.cancelar')}
            </button>
          </>
        )}
      </div>
    </form>
  );
};

export default EditForm;
