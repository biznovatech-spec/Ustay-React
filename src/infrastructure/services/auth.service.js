import { API_URL } from '@/infrastructure/config/api.config';
import { fetchProfile } from './user.service';
import { guardarSesion } from './sesion';
import { api } from '@/infrastructure/http';

export class AuthService {
  static loginWithGoogle() {
    window.location.href = `${API_URL}/auth/google`;
  }

  // Google vuelve con un codigo de un solo uso que se cambia por la sesion
  static async handleGoogleCallback() {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    const codigo = params.get('google');
    // se quita de la url antes de usarlo: ni queda en el historial ni se intenta dos veces
    window.history.replaceState(null, '', window.location.pathname);
    if (error) throw new Error(error);
    if (!codigo) return null;

    const datos = await api.post('/auth/google/canje', { codigo });
    if (!datos?.token || !datos?.usuario) throw new Error('auth_failed');
    guardarSesion(datos);
    return datos;
  }

  static logout() {
    return api.post('/usuario/logout', {}, { auth: true });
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
