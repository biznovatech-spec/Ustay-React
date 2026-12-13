import { TextInput, TextArea, Select, ImagePicker, ServicePicker } from '@/presentation/components/common/form';

const TIPOS_CUARTO = [
  { value: '1', label: 'Simple' },
  { value: '2', label: 'Compartido' },
  { value: '3', label: 'Suite' },
  { value: '4', label: 'Minidepartamento' },
];

const PISOS = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }));

const PERIODOS = ['Mensual', 'Semestral', 'Anual'].map((p) => ({ value: p, label: p }));

export const Intro = ({ aceptado, onAceptar }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Registra tu cuarto con nosotros</h2>
    <p className="text-center mb-2">
      En UStay queremos ayudarte a que alquiles tus cuartos de manera rápida y segura. Para ello, te
      pediremos información detallada sobre cada cuarto que desees publicar, asegurando que tus futuros
      inquilinos tengan toda la información necesaria para elegir con confianza.
    </p>
    <p className="text-center mb-2">
      Por favor, completa todos los datos con precisión para que podamos verificar la calidad y comodidad
      de tu espacio. Solo los cuartos que cumplan con nuestras políticas serán visibles para los usuarios.
    </p>
    <p className="text-center font-semibold mt-4 mb-1">Gracias por confiar en UStay</p>
    <p className="text-center mb-4">Empieza ahora y haz que tu cuarto destaque entre las mejores opciones.</p>
    <p className="text-center underline font-semibold mb-2">Términos y condiciones de registro</p>
    <div className="text-center mb-4">
      <label>
        <input
          type="checkbox"
          checked={aceptado}
          onChange={(e) => onAceptar(e.target.checked)}
          className="mr-2"
        />
        Confirmo que la información es verídica y acepto los términos
      </label>
    </div>
  </>
);

export const TituloDescripcion = ({ datos, onCambio }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Ingrese un título y descripción</h2>
    <p className="text-center mb-4 text-sm">
      Escribe un título claro y llamativo que resuma las características principales de tu cuarto.
    </p>
    <TextInput
      label="Título:"
      placeholder="Ejem: Cuarto en alameda"
      value={datos.title}
      onChange={(e) => onCambio('title', e.target.value)}
    />
    <TextArea
      label="Descripción:"
      placeholder="Ejem: - No se admiten animales"
      value={datos.description}
      onChange={(e) => onCambio('description', e.target.value)}
    />
  </>
);

export const Imagenes = ({ imagenes, onAgregar, onQuitar }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Subir imágenes</h2>
    <p className="text-center mb-4 text-sm">
      Asegúrate de que las imágenes muestren bien los espacios del cuarto. Las fotos son importantes para
      que los interesados puedan conocer mejor el inmueble.
    </p>
    <ImagePicker
      imagenes={imagenes}
      onAgregar={onAgregar}
      onQuitar={onQuitar}
      etiqueta="Selecciona las imágenes para tu cuarto:"
    />
  </>
);

export const Detalles = ({ datos, onCambio }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Detalles del cuarto</h2>
    <p className="text-center mb-4 text-sm">
      Indica el tipo de cuarto, sus dimensiones, el piso donde se encuentra y el número asignado.
    </p>
    <Select
      label="Tipo:"
      opciones={TIPOS_CUARTO}
      value={datos.roomType}
      onChange={(e) => onCambio('roomType', e.target.value)}
    />
    <TextInput
      label="Dimensiones:"
      placeholder="Ejem: 2 m x 3 m"
      value={datos.dimensions}
      onChange={(e) => onCambio('dimensions', e.target.value)}
    />
    <Select
      label="Piso:"
      opciones={PISOS}
      value={datos.floor}
      onChange={(e) => onCambio('floor', e.target.value)}
    />
    <TextInput
      label="N° Cuarto:"
      placeholder="Ejem: 10"
      value={datos.roomNumber}
      onChange={(e) => onCambio('roomNumber', e.target.value)}
    />
  </>
);

export const Costo = ({ datos, onCambio }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Detalles de costo</h2>
    <p className="text-center mb-4 text-sm">
      Detalle la cantidad y el periodo en el que se debe pagar el inmueble.
    </p>
    <TextInput
      label="Precio:"
      type="number"
      placeholder="Ingrese precio"
      value={datos.precio}
      onChange={(e) => onCambio('precio', e.target.value)}
    />
    <Select
      label="Periodo:"
      opciones={PERIODOS}
      placeholder=""
      value={datos.periodo}
      onChange={(e) => onCambio('periodo', e.target.value)}
    />
  </>
);

export const InformacionExtra = ({ datos, onCambio }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Información extra</h2>
    <p className="text-center mb-4 text-sm">
      Proporciona detalles importantes sobre tu cuarto que no se hayan mencionado antes.
    </p>
    <TextArea
      label="Información adicional:"
      placeholder="Ejem: Wifi con alta velocidad, ubicado al lado del vegetariano"
      value={datos.extraInfo}
      onChange={(e) => onCambio('extraInfo', e.target.value)}
    />
  </>
);

export const Servicios = ({ servicios, onAlternar }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Selección de servicios</h2>
    <p className="text-center mb-4 text-sm">
      Selecciona los servicios que están disponibles en tu cuarto o departamento.
    </p>
    <ServicePicker seleccionados={servicios} onAlternar={onAlternar} />
  </>
);

export const DetalleServicios = ({ servicios, detalles, onCambio }) => (
  <>
    <h2 className="text-2xl font-semibold text-center mb-4">Detalles de los servicios</h2>
    <p className="text-center mb-4 text-sm">
      Especifica si cada servicio incluye algún costo o es gratuito.
    </p>
    <div className="space-y-4 mb-6">
      {servicios.map((servicio) => (
        <TextInput
          key={servicio}
          label={`${servicio.charAt(0).toUpperCase()}${servicio.slice(1)}:`}
          placeholder="Ejem: Incluye pero...."
          value={detalles[servicio] || ''}
          onChange={(e) => onCambio(servicio, e.target.value)}
        />
      ))}
    </div>
  </>
);

export const Listo = ({ nombre, onVolver }) => (
  <div className="text-center">
    <h2 className="text-3xl font-bold text-green-700 mb-2">Inmueble registrado con éxito</h2>
    <div className="text-xl font-semibold mb-2">Felicidades {nombre}</div>
    <p className="mb-4 max-w-xl mx-auto">
      Has completado el registro de tu cuarto en UStay. Toda la información quedó guardada y tu
      publicación ya forma parte de la plataforma.
    </p>
    <div className="font-semibold mb-2">¿Qué sigue?</div>
    <p className="mb-4 max-w-xl mx-auto text-sm">
      Tu cuarto ya puede ser visto por los usuarios. Si deseas atraer más interesados, puedes promocionar
      tu publicación para destacarla frente a más potenciales inquilinos.
    </p>
    <button className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800" onClick={onVolver}>
      Regresar al panel
    </button>
    <div className="text-xs text-gray-600 mt-4">
      ¿Tienes dudas o necesitas ayuda? Escríbenos a{' '}
      <a href="mailto:soporte@ustay.com" className="text-blue-700 underline">
        soporte@ustay.com
      </a>
    </div>
  </div>
);
