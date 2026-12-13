import { useState } from 'react'
import { DateTime } from 'luxon'
import { FaRegCreditCard, FaHistory, FaQuestionCircle, FaArrowRight, FaTimes } from 'react-icons/fa'
import { recargarPuntos } from '@/infrastructure/services/puntos.service'
import { useSaldoPuntos } from '@/presentation/hooks/useSaldoPuntos'
import RecargaHistorialModal from './RecargaHistorialModal'
const PointsHeader = () => {
  const [mostrarDeposito, setMostrarDeposito] = useState(false)
  const [mostrarHistorial, setMostrarHistorial] = useState(false)
  const [monto, setMonto] = useState('')
  const { puntos, ultimaRecarga, recargar: obtenerPuntos } = useSaldoPuntos()

  const toggleDeposito = () => {
    setMostrarDeposito(!mostrarDeposito)
    setMonto('')
  }

  // la hora de la ultima recarga llega en UTC y se muestra en la de Lima
  const ultimaRecargaReal = ultimaRecarga
    ? DateTime.fromISO(ultimaRecarga, { zone: 'utc' }).setZone('America/Lima').toFormat('dd/MM/yyyy hh:mm a')
    : '-'

  const handleEnviar = async () => {
    if (!monto || isNaN(monto) || parseFloat(monto) <= 0) return

    try {
      const usuario_id = localStorage.getItem('userId')
      if (!usuario_id) throw new Error('Usuario no identificado')

      const monto_soles = parseFloat(monto)
      const puntos_obtenidos = Math.floor(monto_soles * 2)

      await recargarPuntos({
        usuario_id,
        monto_soles,
        puntos_obtenidos,
      })

      await obtenerPuntos()
      alert(`Recarga exitosa: S/. ${monto_soles} equivalen a ${puntos_obtenidos} ptos.`)
      setMostrarHistorial(true)
    } catch (error) {
      console.error('Error al recargar puntos:', error)
      alert(error.message || 'Error al recargar puntos')
    } finally {
      toggleDeposito()
    }
  }

  return (
    <div className="border rounded-md mb-6">
      <div className="bg-slate-900 text-white text-sm px-4 py-2 flex items-center gap-2">
        <FaRegCreditCard />
        <span>Sistema de Puntos de USTAY</span>
      </div>

      <div className="flex flex-wrap justify-between items-start p-4 text-sm">
        <div>
          <p className="mb-1">
            <span className="text-gray-600">Tus Puntos:</span>{' '}
            <strong>{puntos} ptos.</strong>
          </p>
          <button
            onClick={() => setMostrarHistorial(true)}
            className="border text-xs px-3 py-1 rounded flex items-center gap-2"
          >
            <FaHistory /> VER HISTORIAL
          </button>
        </div>

        <div className="text-sm text-gray-700">
          <p className="font-semibold mb-1">COSTE DE CREDITOS</p>
          <p>S/. 15.00 = <strong>30 ptos.</strong></p>
          <p>S/. 5.00 = <strong>6 ptos.</strong></p>
          <div className="mt-1 text-xs text-gray-500">
            <p className="flex items-center gap-1">
              <FaQuestionCircle /> ¿Para qué sirve los créditos?
            </p>
            <p className="flex items-center gap-1">
              <FaQuestionCircle /> ¿Qué planes hay?
            </p>
          </div>
        </div>

        <div className="text-end">
          <p className="text-xs text-gray-500 mb-1">Depositar:</p>

          {!mostrarDeposito && (
            <button
              onClick={toggleDeposito}
              className="bg-white border rounded px-3 py-1 flex items-center gap-2 text-xs shadow-sm hover:bg-gray-50"
            >
              DEPOSITE AQUÍ <img src="/visa.png" alt="visa" className="h-4" />
            </button>
          )}

          {mostrarDeposito && (
            <div className="flex mt-1 gap-1">
              <input
                type="number"
                className="border px-2 py-1 text-sm rounded w-20"
                placeholder="0"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
              />
              <button
                className="bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded text-sm"
                title="Enviar"
                onClick={handleEnviar}
              >
                <FaArrowRight />
              </button>
              <button
                className="bg-gray-200 hover:bg-gray-300 px-2 py-1 rounded text-sm"
                title="Cancelar"
                onClick={toggleDeposito}
              >
                <FaTimes />
              </button>
            </div>
          )}

          <p className="text-[11px] text-gray-400 mt-1">
            Ult. depósito: {ultimaRecargaReal || '—'}
          </p>
        </div>
      </div>

      <RecargaHistorialModal
        visible={mostrarHistorial}
        onClose={() => setMostrarHistorial(false)}
      />

    </div>
  )
}

export default PointsHeader