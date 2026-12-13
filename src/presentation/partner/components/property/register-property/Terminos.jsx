import { useRef } from 'react';
import { FiFileText, FiX } from 'react-icons/fi';

const clausulas = [
  ['Quién puede registrar una propiedad', 'Al registrar una vivienda en UStay, declaras que eres su titular o que cuentas con autorización para gestionarla y ofrecer sus cuartos. Usa tu propia cuenta y protege tus credenciales.'],
  ['Datos de la vivienda', 'Proporciona una dirección, referencia y número de pisos correctos. Si marcas la ubicación, comprueba que corresponda a la entrada de la vivienda. Actualiza la ficha cuando cambien estos datos.'],
  ['Fotografías y privacidad', 'Usa imágenes recientes que tengas derecho a compartir. Evita rostros, documentos, matrículas y objetos que identifiquen a residentes. Autorizas a UStay a almacenar y mostrar estas imágenes para revisar la propiedad y presentar los alojamientos asociados. Las fotos se alojan en Cloudinary mediante enlaces públicos.'],
  ['Solicitud de verificación', 'El registro guarda tu ficha. Para habilitar el registro de cuartos, solicita la verificación en Propiedades. Un inspector revisará la información y podrá aprobarla o indicar qué debes corregir. Si la solicitud se rechaza, puedes corregirla y enviarla de nuevo.'],
  ['Cambios y publicación', 'Mientras se revisa la propiedad, la edición y la eliminación quedan bloqueadas. Si modificas la dirección, la ubicación o el número de pisos después de la aprobación, deberás solicitar una nueva verificación. La aprobación no garantiza reservas ni certifica la titularidad o seguridad del inmueble.'],
  ['Reglas de convivencia', 'Describe de forma clara las condiciones que se aplican a los ocupantes. Respeta la privacidad de los residentes y evita condiciones discriminatorias o contrarias a la normativa aplicable.'],
  ['Correcciones y ayuda', 'Puedes editar la ficha desde Propiedades cuando su estado lo permita. Al eliminarla también eliminas los cuartos asociados. Si necesitas ayuda con tu ficha o tus datos, utiliza el Centro de ayuda de tu perfil.'],
];

export default function Terminos({ aceptado, onAceptar }) {
  const dialogo = useRef(null);
  return (
    <div className="mt-6 border-t border-slate-200 pt-5">
      <button type="button" aria-haspopup="dialog" onClick={() => dialogo.current.showModal()}
        className="flex items-center gap-2 text-left text-sm font-bold underline underline-offset-4 hover:text-orange-800">
        <FiFileText aria-hidden /> Términos y condiciones de registro
      </button>
      <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={aceptado}
          onChange={e => onAceptar(e.target.checked)} />
        He leído y acepto los términos y condiciones.
      </label>
      <dialog ref={dialogo} aria-labelledby="titulo-terminos" className="m-auto w-[min(92vw,640px)] rounded-2xl text-secondary shadow-xl backdrop:bg-slate-950/55">
        <div className="flex max-h-[85dvh] flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-gray-200 p-5">
            <h2 id="titulo-terminos" className="text-xl font-bold">Términos y condiciones de registro</h2>
            <button type="button" aria-label="Cerrar" className="p-2" onClick={() => dialogo.current.close()}><FiX size={20} /></button>
          </header>
          <div tabIndex={0} className="overflow-auto px-6 pb-6 text-sm leading-6 text-gray-700">
            {clausulas.map(([titulo, texto], i) => (
              <section key={titulo}>
                <h3 className="mb-1 mt-5 font-bold text-secondary">{i + 1}. {titulo}</h3>
                <p>{texto}</p>
              </section>
            ))}
          </div>
          <footer className="flex items-center justify-between gap-3 border-t border-gray-200 p-5 text-sm font-bold">
            <button type="button" onClick={() => dialogo.current.close()}>Volver</button>
            <button type="button" className="rounded-lg bg-secondary px-5 py-3 text-white"
              onClick={() => { onAceptar(true); dialogo.current.close(); }}>Aceptar términos</button>
          </footer>
        </div>
      </dialog>
    </div>
  );
}
