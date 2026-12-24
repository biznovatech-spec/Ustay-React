# Guía de diseño de Viveaca

## Jerarquía y contenido

- Abre el hero con el título principal. Evita las etiquetas pequeñas sobre los títulos, sobre todo en mayúsculas espaciadas, con rayas decorativas o dentro de píldoras. Coloca el contexto imprescindible en el título o en la descripción. Las etiquetas funcionales, como el estado de una solicitud, conservan su lugar junto al dato que explican.
- Escribe títulos que indiquen qué encontrará o hará la persona. En el formulario, «Solicitud de partner» funciona como título y basta para nombrar la sección.
- Conserva el texto que ayuda a decidir o actuar. Da prioridad a información concreta de Viveaca, como la zona, el tipo de alojamiento o los documentos necesarios. Elimina eslóganes intercambiables, beneficios repetidos y cifras de adorno.

## La marca

Los valores viven en `src/presentation/assets/marca.css`. Las clases de Tailwind (`text-suave`, `border-linea`, `bg-arena`, también `gray-*` y `orange-*`) apuntan a ellos desde `src/index.css`. `tests/marca.test.js` avisa si aparece un color o una familia de iconos fuera de esta guía.

- **Color.** Textos en `--tinta`, `--carbon` y `--suave`. Líneas en `--linea` y `--borde`. Fondos en `--papel`, `--arena` y blanco. Todos son cálidos: no entran grises azulados. Para enlaces, foco y selección, `--teja`. Verde y rojo solo indican estados.
- **Degradado.** `--marca` queda para la acción principal de cada vista, con letra tinta. Nunca con letra blanca, que no se lee bien.
- **Letra.** Una sola, Outfit, en seis tamaños: `--t-nota`, `--t-texto`, `--t-lectura`, `--t-subtitulo`, `--t-titulo` y `--t-portada`.
- **Esquinas.** `--r1` en botones y campos, `--r2` en piezas interiores y `--r3` en tarjetas y ventanas.
- **Botones.** `<Button>` o la clase `ui-button`, con `data-variant`: sin variante, el degradado; `outline`, con borde; `ghost`, solo texto; `danger`, para borrar. Sobre fotos, `inverse`. Una sola acción principal por vista.
- **Iconos.** Los de `assets/icons/marca.jsx` son propios y van en lo que es de Viveaca: tipos de cuarto, servicios, universidad, verificación y acuerdos. Llevan un detalle con el degradado; sobre naranja, `--icono-detalle: white`. Para lo demás, `react-icons/fi`. Los logos de Google y WhatsApp conservan su dibujo.
- **Cabecera.** Transparente solo sobre la foto de portada; al bajar, o sin foto, es sólida. Mensajes y avisos viven ahí.
- **Botón flotante.** Uno como máximo: el asistente si está disponible y, si no, «Volver arriba».

## Composición y componentes

- Usa Inicio como referencia para los heroes públicos. Reutiliza la tipografía y los botones existentes. Sobre fotos, usa el botón de borde blanco (`outline` con `inverse`) para la acción principal y el de solo texto (`ghost`) para la secundaria.
- Elige la estructura según el contenido. Reserva las tarjetas para elementos que se comparan, se eligen o se abren. Evita la fila automática de tres tarjetas idénticas con iconos, radios y sombras que duplican la jerarquía del título.
- Usa el naranja de Viveaca con intención. Evita halos, manchas de degradado, vidrio y sombras superpuestas como decoración por defecto. Mantén contraste suficiente sobre cada fondo.
- La fotografía tiene que aportar contexto. Revisa el encuadre real en horizontal, casi cuadrado y móvil. En partners, las dos personas y la llave son el centro de la escena.
- Usa movimiento para mostrar un cambio de estado o continuidad entre vistas. Respeta la preferencia de movimiento reducido.

## Respuesta a lo que hace la persona

Está en `common/movimiento.css`. Cada movimiento dura menos de un segundo, ocurre una vez y se apaga con la preferencia de movimiento reducido.

- **Guardar un cuarto.** `common/BotonFavorito.jsx` en toda la web. El corazón se llena con el degradado y late solo al pulsarlo.
- **Algo salió bien.** El mismo botón lo dice: `Button` con `hecho` y el gancho `useHecho`. Deja el aviso `Alert` para lo que necesita explicación.
- **Cargando.** La silueta de lo que viene, con las piezas de `common/skeleton`. `SkeletonFilas` sirve cuando no hay una propia. Sin textos sueltos de «Cargando…» ni ruedas.
- **Llegó el contenido.** La clase `entra` en el bloque que aparece, no en cada pieza.
- **Cifras.** `common/Cuenta.jsx` para el número principal de un panel. Los lectores de pantalla oyen solo el valor final.

## Datos que dan confianza

Se muestran cuando son ciertos y dicen algo; si faltan, no se pone nada en su lugar. Las piezas están en `room/room-detail/Confianza.jsx`.

- «Suele responder en…» sale de al menos 3 conversaciones de los últimos 90 días.
- «Lo guardaron…» aparece desde 3 personas.
- «Casa verificada el…» usa la fecha de la última inspección aprobada.
- La distancia a la universidad es en línea recta y prefiere la sede que la persona eligió.

## Rapidez

La meta es que lo principal se vea antes de tres segundos en un celular modesto con señal lenta.

- **Páginas nuevas.** Se cargan con `lazy` en `App.jsx`. Si se abre desde un enlace, agrégala también a `vite.adelanto.js`, para que baje a la vez que la aplicación.
- **Fotos.** Usa `<Foto>` con `sizes`: pide a Cloudinary el tamaño en que se ve. Guarda las del proyecto en webp, con una versión de 480 px si salen en tarjetas.
- **Lo pesado espera.** El mapa se carga al acercarse y el video de la portada, cuando la página ya está lista. Con ahorro de datos o señal lenta queda la imagen.
- **Estilos.** Cada página trae los suyos y pueden llegar en cualquier orden. Si una regla corrige a otra, dale más precisión en vez de confiar en cuál va después.
- **Título.** Cada página pone el suyo con `useTitulo` o en `shared/titulos.js`. Las que se comparten tienen además su tarjeta en `/compartir`, en el backend.

## Los paneles

- **Primero lo pendiente.** El inicio de cada rol abre con lo que esa persona tiene que atender y un botón para hacerlo. Después van las cifras, sin caja, y al final el detalle.
- **Nombres, no números.** Personas, cuartos y propiedades se muestran con su nombre, su dirección o su foto. El número interno no se enseña ni se pide.
- **Listados.** Usa `supervision/Registros.jsx`: tabla en computadora y fichas en el celular, sin desplazar de lado. La primera columna reconoce la fila con `Ficha`.
- **Estados.** `supervision/Estado.jsx`, con su punto de color y su palabra.
- **Palabras.** «Puntos» para el saldo del partner, «recarga» para comprarlos e «Inicio» para la portada del panel. Se tutea.

### Textos de los paneles en tres idiomas

- El texto se escribe en español dentro del código y pasa por `tp`: `tp('Guardar cambios')`. La frase es su propia clave, así que en español no se baja ningún diccionario.
- Las traducciones van en `src/i18n/locales/panel/en.json` y `pt.json`. `tests/panel-idiomas.test.jsx` avisa si a una frase le falta alguna.
- Una frase con datos se escribe entera, sin sumar trozos: `tp('{{nombre}} ya puede entrar.', { nombre })`. Si cambia con la cantidad, `cuantos(n, '{{n}} foto', '{{n}} fotos')`.
- Las listas fijas (menús, columnas, estados) quedan en español y se traducen al pintarlas. En un `<option>` el `value` conserva el valor que espera la API.
- La web pública y los componentes que comparte con el panel usan `t()` y los diccionarios `es`, `en` y `pt`.
- Las condiciones legales se quedan en español hasta que se apruebe su traducción.

## Revisión antes de entregar

Lee primero solo los títulos y las acciones. Comprueba que explican el recorrido. Revisa después el contraste, el foco de teclado y el encuadre a distintos anchos y alturas.

## Referencias

- [Conversación de r/UX_Design sobre patrones repetidos en interfaces generadas](https://www.reddit.com/r/UX_Design/comments/1v3tghy/what_gives_away_a_website_as_fully_vibecoded/) y [conversación de r/saasbuild sobre etiquetas, degradados y cuadrículas repetitivas](https://www.reddit.com/r/saasbuild/comments/1wldgfw/anyone_else_notice_every_aibuilt_site_looks_the/).
- [Nielsen Norman Group sobre jerarquía visual y consistencia](https://www.nngroup.com/articles/why-does-design-look-good/) y [sobre separar el contenido del ruido visual](https://www.nngroup.com/articles/signal-noise-ratio/).
