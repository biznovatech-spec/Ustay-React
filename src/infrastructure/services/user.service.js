import { api, conCache, invalidarCache } from '@/infrastructure/http';

// el perfil lo piden la sesion y la pantalla de datos: se comparte un minuto
export const fetchProfile = () =>
  conCache('perfil', () => api.get('/usuario/perfil', { auth: true }), 60000);

// al iniciar o cerrar sesion, y tras cada cambio, el perfil guardado deja de valer
export const olvidarPerfil = () => invalidarCache('perfil');

const guardar = async (peticion) => {
  const datos = await peticion;
  olvidarPerfil();
  return datos;
};

export const updateProfile = (datos) => guardar(api.put('/usuario/perfil', datos, { auth: true }));

export const updateEmail = (correo_electronico, contrasena) =>
  guardar(api.put('/usuario/perfil/correo', { correo_electronico, contrasena }, { auth: true }));

export const enviarCodigoCorreo = () => api.post('/usuario/perfil/correo/codigo', {}, { auth: true });

export const verificarCorreo = (codigo) =>
  guardar(api.post('/usuario/perfil/correo/verificar', { codigo }, { auth: true }));

export const updatePartnerData = (datos) =>
  guardar(api.put('/usuario/perfil/partner', datos, { auth: true }));

export const changePassword = (currentPassword, newPassword) =>
  api.put('/usuario/change-password', { currentPassword, newPassword }, { auth: true });

// cerrar la cuenta pide la clave otra vez: el token por si solo no basta para algo
// que no se deshace. Quien entro con Google confirma escribiendo su correo.
export const darDeBajaCuenta = (confirmacion) =>
  api.delete('/usuario/cuenta', { cuerpo: confirmacion, auth: true });
