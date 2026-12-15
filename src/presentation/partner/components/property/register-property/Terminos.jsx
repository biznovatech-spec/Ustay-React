import TerminosRegistro from '../../TerminosRegistro';

const clausulas = [
  ['Quién puede registrar una propiedad', 'Al registrar una vivienda en Viveaca, declaras que eres su titular o que cuentas con autorización para gestionarla y ofrecer sus cuartos. Usa tu propia cuenta y protege tus credenciales.'],
  ['Datos de la vivienda', 'Proporciona una dirección, referencia y número de pisos correctos. Si marcas la ubicación, comprueba que corresponda a la entrada de la vivienda. Actualiza la ficha cuando cambien estos datos.'],
  ['Fotografías y privacidad', 'Usa imágenes recientes que tengas derecho a compartir. Evita rostros, documentos, matrículas y objetos que identifiquen a residentes. Autorizas a Viveaca a almacenar y mostrar estas imágenes para revisar la propiedad y presentar los alojamientos asociados. Las fotos se alojan en Cloudinary mediante enlaces públicos.'],
  ['Solicitud de verificación', 'El registro guarda tu ficha. Para habilitar el registro de cuartos, solicita la verificación en Propiedades. Un inspector revisará la información y podrá aprobarla o indicar qué debes corregir. Si la solicitud se rechaza, puedes corregirla y enviarla de nuevo.'],
  ['Cambios y publicación', 'Mientras se revisa la propiedad, la edición y la eliminación quedan bloqueadas. Si modificas la dirección, la ubicación o el número de pisos después de la aprobación, deberás solicitar una nueva verificación. La aprobación no garantiza reservas ni certifica la titularidad o seguridad del inmueble.'],
  ['Reglas de convivencia', 'Describe de forma clara las condiciones que se aplican a los ocupantes. Respeta la privacidad de los residentes y evita condiciones discriminatorias o contrarias a la normativa aplicable.'],
  ['Correcciones y ayuda', 'Puedes editar la ficha desde Propiedades cuando su estado lo permita. Al eliminarla también eliminas los cuartos asociados. Si necesitas ayuda con tu ficha o tus datos, utiliza el Centro de ayuda de tu perfil.'],
];

export default function Terminos(props) {
  return <TerminosRegistro {...props} clausulas={clausulas} />;
}
