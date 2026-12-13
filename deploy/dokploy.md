# Ustay-React en Dokploy

1. Publica los cambios de Ustay-React y crea una Application desde su rama `master`. Elige Dockerfile, contexto raíz y ruta `./Dockerfile`.
2. Copia [la plantilla](.env.example) en **Build Args**. Sustituye VITE_API_URL por la URL pública HTTPS de la API sin barra final ni sufijo /api. Comprueba que su ruta /salud responde. Para fotos configura el nombre de tu cuenta Cloudinary y el preset de carga sin firma. Si los dejas vacíos, el código usa los valores predeterminados de upload.js. Todo VITE_* es público.
3. Apunta el DNS de ustay.example al servidor usando tu dominio real. Configura Domains con HTTPS y puerto interno **8080**. Registra ese mismo origen en FRONTEND_URL y CORS_ORIGINS de la API.
4. Despliega y comprueba /salud, la portada y la recarga de /room/8. En la pestaña Red del navegador verifica que las solicitudes llegan a tu API y prueba iniciar sesión.

Vite incorpora los valores durante la compilación. Si cambias un Build Arg, reconstruye la imagen. Nginx sirve los archivos estáticos y resuelve las rutas de React sin necesitar Node en ejecución.
