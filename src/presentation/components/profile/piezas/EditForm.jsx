import { useTranslation } from 'react-i18next';

// la caja de edicion de una fila: campos, guardar y cancelar
export const EditForm = ({ onGuardar, onCancelar, guardando, children, textoGuardar }) => {
  const { t } = useTranslation();

  return (
    <form
      onSubmit={(evento) => {
        evento.preventDefault();
        onGuardar();
      }}
      className="space-y-3 rounded-lg bg-gray-50 p-4"
    >
      {children}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={guardando}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:brightness-95 disabled:opacity-60"
        >
          {guardando ? t('comun.guardando') : textoGuardar || t('comun.guardar')}
        </button>
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-white"
        >
          {t('comun.cancelar')}
        </button>
      </div>
    </form>
  );
};

export default EditForm;
