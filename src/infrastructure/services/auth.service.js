import { API_URL } from '@/infrastructure/config/api.config';
import { fetchProfile } from './user.service';
import { guardarSesion } from './sesion';
import { api } from '@/infrastructure/http';

export class AuthService {
  static loginWithGoogle() {
    window.location.href = `${API_URL}/auth/google`;
  }

  // Google vuelve con el token en la url y de ahi se arma la sesion
  static async handleGoogleCallback() {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    if (error) throw new Error(`Error de autenticación: ${error}`);

    const token = params.get('token');
    if (!token) throw new Error('No se recibió token');

    // el token se guarda primero porque el perfil se pide con el, y la sesion entera despues
    guardarSesion({ token });
    const datos = await fetchProfile();
    if (!datos?.user) throw new Error('Respuesta no válida del servidor');

    guardarSesion({ token, usuario: datos.user });
    return { token, usuario: datos.user };
  }

  static async login({ email, password }) {
    const datos = await api.post('/usuario/login', {
      correo_electronico: email,
      contrasena: password,
    });
    guardarSesion(datos);
    return datos;
  }

  static async register(datosUsuario) {
    const correo = datosUsuario.email;
    const datos = await api.post('/usuario/register', {
      nombre: datosUsuario.nombre,
      apellido_pa: datosUsuario.apellido_pa,
      apellido_ma: datosUsuario.apellido_ma,
      correo_electronico: correo,
      contrasena: datosUsuario.password,
    });
    return { success: true, message: datos.message, email: correo };
  }

  static async verifyEmail(email, codigo) {
    const datos = await api.post('/usuario/verify-email', {
      correo_electronico: email,
      codigo,
    });
    guardarSesion(datos);
    return datos;
  }

  static getProfile() {
    return fetchProfile();
  }
}
