import { Button } from '@/presentation/components/common/Button'
// components/ConfirmModal.jsx
import { FiShield } from 'react-icons/fi';
import { CAPAS } from '@/shared/capas';
import { tp } from '@/i18n/panel';

const ConfirmModal = ({ visible, onClose, onConfirm, title, message, confirmLabel = tp('Confirmar') }) => {
  if (!visible) return null

  return (
    <div className={`fixed inset-0 bg-black/30 ${CAPAS.modal} flex items-center justify-center`}>
      <div role="dialog" aria-modal="true" aria-label={title} className="bg-white p-6 rounded-lg shadow-xl w-[90%] max-w-sm text-center">
        <div className="flex justify-end">
          <button type="button" aria-label={tp('Cerrar')} onClick={onClose} className="text-gray-500 text-lg font-semibold">×</button>
        </div>
        <div className="flex justify-center mb-4">
          <div className="bg-red-100 text-red-600 p-3 rounded-full">
            <FiShield className="text-xl" />
          </div>
        </div>
        <h2 className="text-base font-semibold mb-2">{title}</h2>
        <p className="text-sm text-gray-600 mb-4">{message}</p>
        <div className="flex justify-center gap-3">
          <Button variant="outline"
            onClick={onClose}
>
            {tp('Cancelar')}
          </Button>
          <Button
            onClick={onConfirm}
>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
