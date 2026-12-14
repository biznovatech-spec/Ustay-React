import { Button } from '@/presentation/components/common/Button'
import { TextInput, TextArea, Select, ImagePicker } from '@/presentation/components/common/form';
import MapSelector from '../../MapSelector';

const PISOS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n} piso${n > 1 ? 's' : ''}` }));

export const Intro = ({ aceptado, onAceptar }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Registra tu propiedad con nosotros</h2>
    <p className="text-center mb-4">
      Bienvenido a UStay. Para comenzar a publicar tus cuartos es necesario registrar tu vivienda con
      información verídica y completa. Revisaremos esa información y verificaremos la propiedad para
      validar su ubicación, su estado y los servicios disponibles. Solo las viviendas que superen la
      revisión podrán publicar cuartos.
    </p>
    <div className="font-semibold text-center mt-4 mb-2">Gracias por confiar en UStay</div>
    <div className="text-center mb-2 underline font-semibold">Términos y condiciones de registro</div>
    <div className="flex justify-center mb-4">
      <label>
        <input
          type="checkbox"
          checked={aceptado}
          onChange={(e) => onAceptar(e.target.checked)}
          className="mr-2"
        />
        He leído y acepto
      </label>
    </div>
  </>
);

export const Direccion = ({ datos, onCambio }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Ingresa una dirección</h2>
    <p className="text-center mb-4">
      Escribe la dirección exacta de tu vivienda y una referencia que facilite su ubicación.
    </p>
    <TextInput
      label="Dirección:"
      placeholder="Ejem: Raña, Urb. San Francisco"
      value={datos.direccion}
      onChange={(e) => onCambio('direccion', e.target.value)}
    />
    <TextInput
      label="Referencia:"
      placeholder="Ejem: Frente al vegetariano"
      value={datos.referencia}
      onChange={(e) => onCambio('referencia', e.target.value)}
    />
  </>
);

export const Ubicacion = ({ coords, onCoords }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Ubica tu propiedad</h2>
    <p className="text-center mb-4">
      Señala la ubicación exacta de tu vivienda en el mapa para facilitar su verificación.
    </p>
    <div className="flex flex-col items-center">
      <MapSelector selectedCoords={coords} onSelect={onCoords} />
      {coords && (
        <div className="mt-2 text-sm text-gray-700">
          Coordenadas seleccionadas: lat: {coords.lat}, lng: {coords.lng}
        </div>
      )}
    </div>
  </>
);

export const Imagenes = ({ imagenes, onAgregar, onQuitar }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Subir imágenes</h2>
    <p className="text-center mb-4">
      Sube fotos claras y recientes de la vivienda: la fachada, los espacios comunes y los cuartos.
      Las tres primeras son las que se muestran en la ficha.
    </p>
    <ImagePicker
      imagenes={imagenes}
      onAgregar={onAgregar}
      onQuitar={onQuitar}
      etiqueta="Selecciona las imágenes de tu propiedad:"
    />
  </>
);

export const InformacionExtra = ({ datos, onCambio }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Información extra</h2>
    <p className="text-center mb-4">
      Indica cuántos pisos tiene la vivienda y las reglas que deben respetar los inquilinos.
    </p>
    <Select
      label="Cant. Pisos:"
      opciones={PISOS}
      placeholder="Selecciona"
      value={datos.pisos}
      onChange={(e) => onCambio('pisos', e.target.value)}
    />
    <TextArea
      label="Reglas de casa:"
      rows={3}
      placeholder="Ejem: No se admiten mascotas."
      value={datos.reglas}
      onChange={(e) => onCambio('reglas', e.target.value)}
    />
  </>
);

export const Listo = ({ nombre, onVolver }) => (
  <div className="flex flex-col items-center text-center">
    <h2 className="text-3xl font-bold mb-2 text-green-700 mt-4">Propiedad registrada con éxito</h2>
    <div className="text-xl font-semibold mb-2">Felicidades {nombre}</div>
    <p className="mb-4">
      Has completado el registro de tu vivienda en UStay. Toda la información quedó guardada y tu
      propiedad ya forma parte de la plataforma.
    </p>
    <div className="text-left mb-4 max-w-lg">
      <div className="font-bold mb-1">¿Qué sigue?</div>
      <div className="mb-2 text-sm">
        Para publicar cuartos hay que completar la verificación de la propiedad. Es un proceso sencillo
        que garantiza que los espacios cumplen con los estándares de calidad.
      </div>
      <div className="font-bold mb-1">¿Cómo funciona la verificación?</div>
      <ul className="text-sm mb-2 list-disc pl-5">
        <li>Un inspector visita la propiedad cuando la solicitas.</li>
        <li>Revisa condiciones generales, servicios, seguridad y que todo coincida con lo registrado.</li>
        <li>Si está en orden, la propiedad queda habilitada para publicar cuartos.</li>
      </ul>
      <div className="text-blue-700 font-semibold">
        Puedes solicitar la verificación cuando quieras desde tu panel de propiedad.
      </div>
    </div>
    <Button className="mb-4" onClick={onVolver}>
      Regresar al panel
    </Button>
    <div className="text-xs text-gray-600">
      ¿Tienes dudas o necesitas ayuda? Escríbenos a{' '}
      <a href="mailto:soporte@ustay.com" className="text-blue-700 underline">
        soporte@ustay.com
      </a>
    </div>
  </div>
);
