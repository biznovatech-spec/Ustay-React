import { FiX } from 'react-icons/fi';

// lista de imagenes elegidas con su vista previa y el selector de archivos
export const ImagePicker = ({ imagenes = [], onAgregar, onQuitar, etiqueta = 'Selecciona las imágenes:', multiple = true }) => (
  <>
    <div className="space-y-4 mb-4">
      {imagenes.map((imagen, i) => (
        <div key={`${imagen.name}-${i}`} className="flex items-center justify-between border p-2 rounded-lg shadow-sm">
          <div className="flex items-center gap-2">
            <img
              src={URL.createObjectURL(imagen)}
              alt={`Vista previa ${i + 1}`}
              className="w-8 h-8 object-cover rounded-lg"
            />
            <span className="text-sm">{imagen.name}</span>
          </div>
          <button
            type="button"
            onClick={() => onQuitar(i)}
            className="text-gray-600 hover:text-red-600"
            aria-label={`Quitar ${imagen.name}`}
          >
            <FiX />
          </button>
        </div>
      ))}
    </div>

    <div className="mt-4">
      <label className="block text-sm font-medium mb-2">{etiqueta}</label>
      <input
        type="file"
        multiple={multiple}
        accept="image/*"
        onChange={(e) => onAgregar(Array.from(e.target.files))}
        className="w-full border px-3 py-2 rounded-lg"
      />
    </div>
  </>
);

export default ImagePicker;
