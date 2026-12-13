export const canales = {
  correo: 'soporte@ustay.pe',
  whatsapp: 'https://wa.me/51999888777',
};

export const temas = [
  { nombre: 'Todos' },
  { nombre: 'Propiedades', ruta: '/IMS/property', accion: 'Ir a Propiedades' },
  { nombre: 'Cuartos', ruta: '/IMS/room', accion: 'Ir a Cuartos' },
  { nombre: 'Promociones', ruta: '/IMS/promotion', accion: 'Ir a Promociones' },
  { nombre: 'Mi cuenta', ruta: '/profile/security', accion: 'Abrir seguridad de mi cuenta' },
];

export const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export const preguntas = [
  {
    id: 'verificar', grupo: 1, claves: 'verificación vivienda inspector pendiente',
    titulo: '¿Cómo solicito la verificación de mi propiedad?',
    respuesta: 'En Propiedades, busca la tarjeta de tu vivienda y pulsa Verificar. El estado cambiará a Pendiente. Un inspector revisará la solicitud. Mientras esté en revisión, no podrás editarla ni eliminarla.',
  },
  {
    id: 'registrar', grupo: 2, claves: 'publicar habitación bloqueado deshabilitado',
    titulo: '¿Por qué no puedo registrar un cuarto?',
    respuesta: 'En Cuartos, abre el selector Todas las propiedades y elige una vivienda verificada. Así se habilita Registrar Cuarto. Si la vivienda sigue pendiente, consulta su estado en Propiedades.',
  },
  {
    id: 'rechazo', grupo: 1, claves: 'rechazada rechazado corregir reenviar',
    titulo: '¿Qué hago si rechazaron mi propiedad?',
    respuesta: 'Lee el motivo en la tarjeta de la propiedad. Pulsa el lápiz, corrige la información y guarda los cambios. Después selecciona Reenviar para solicitar una nueva revisión.',
  },
  {
    id: 'fotos', grupo: 2, claves: 'imágenes subir foto portada error carga',
    titulo: '¿Cómo cambio la foto de portada de un cuarto al registrarlo?',
    respuesta: 'En el paso Fotos, la primera imagen es la portada. Quita las fotos anteriores con el icono de papelera hasta que la que prefieras quede primera. Puedes volver a añadir las demás. Comprueba la portada en Resumen antes de finalizar.',
  },
  {
    id: 'promocion', grupo: 3, claves: 'activar plan puntos destacar',
    titulo: '¿Cómo promociono un cuarto?',
    respuesta: 'Busca el cuarto en Promociones y abre la opción para activar una promoción. Revisa la duración y el costo en puntos del plan antes de confirmar. Si ya tiene una promoción activa, consulta su historial.',
  },
  {
    id: 'saldo', grupo: 3, claves: 'recargar saldo pagos depósitos',
    titulo: '¿Dónde veo mis puntos y recargas?',
    respuesta: 'En la parte superior de Promociones encontrarás tu saldo y la fecha del último depósito. Pulsa Ver historial junto al saldo para revisar tus recargas.',
  },
  {
    id: 'cambiar', grupo: 4, claves: 'contraseña clave correo electrónico acceso seguridad',
    titulo: '¿Cómo cambio mi contraseña o mi correo?',
    respuesta: 'Abre Seguridad en tu perfil de usuario. Elige el dato que quieres actualizar y completa la comprobación que aparece en pantalla. El enlace de abajo te lleva directamente a esa sección.',
  },
  {
    id: 'editar', grupo: 1, claves: 'dirección mapa ubicación piso verificada',
    titulo: '¿Cuándo tengo que volver a verificar una propiedad?',
    respuesta: 'Si cambias la dirección, la ubicación en el mapa o el número de pisos de una propiedad verificada, vuelve a solicitar la verificación antes de registrar nuevos cuartos.',
  },
  {
    id: 'precio', grupo: 2, claves: 'alquiler precio servicios wifi agua mensual semestral anual',
    titulo: '¿Cómo indico qué servicios incluye el alquiler?',
    respuesta: 'En Precio, indica el importe en soles para el periodo elegido. En Servicios, marca los que ofrece el cuarto. En Resumen, explica para cada uno si está incluido o si se paga aparte, por ejemplo, “Agua incluida” o “Luz según consumo”.',
  },
];
