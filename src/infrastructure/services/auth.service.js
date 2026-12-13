import { API_URL } from '@/infrastructure/config/api.config';
import { fetchProfile, olvidarPerfil } from './user.service';
import { api } from '@/infrastructure/http';

// lo que la sesion guarda en el navegador
const guardarSesion = ({ token, usuario }) => {
  if (!token) return;
  olvidarPerfil();
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(usuario));
  localStorage.setItem('userId', usuario?.usuario_id || usuario?.id || '');
};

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

    localStorage.setItem('token', token);
    olvidarPerfil();
    const datos = await fetchProfile();
    if (!datos?.user) throw new Error('Respuesta no válida del servidor');

    localStorage.setItem('user', JSON.stringify(datos.user));
    localStorage.setItem('userId', datos.user.usuario_id);
    return datos;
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
      rol_id: 1,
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
