import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthService } from '@/infrastructure/services/auth.service';
import { useNavigate } from 'react-router-dom';
import { olvidarPerfil } from '@/infrastructure/services/user.service';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!token);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isSubscribed = true;

    const loadProfile = async () => {
      setLoading(true);
      if (!token) {
        if (isSubscribed) {
          setUser(null);
          setIsAuthenticated(false);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await AuthService.getProfile();
        if (!isSubscribed) return;

        const userData = response.user || response.usuario || response;

        if (userData) {
          setUser(userData);
          setIsAuthenticated(true);
          localStorage.setItem('user', JSON.stringify(userData));
          if (userData.usuario_id || userData.id) {
            localStorage.setItem('userId', userData.usuario_id || userData.id);
          }
        } else {
          throw new Error('Datos de usuario no válidos');
        }
      } catch (error) {
        console.error('Error al cargar perfil:', error);
        if (isSubscribed) {
          // Solo desloguea si el usuario ya estaba autenticado antes
          if (user) {
            console.warn('Deslogueando porque falló la carga de perfil en sesión activa');
            logout();
        }
        }
      }
      finally {
        if (isSubscribed) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      isSubscribed = false;
    };
  }, [token]);

  // vuelve a pedir el perfil para que la cabecera muestre los datos recien guardados
  const refrescarUsuario = useCallback(async () => {
    if (!token) return null;
    olvidarPerfil();

    try {
      const respuesta = await AuthService.getProfile();
      const datos = respuesta.user || respuesta.usuario || respuesta;
      if (!datos) return null;

      setUser(datos);
      localStorage.setItem('user', JSON.stringify(datos));
      return datos;
    } catch (error) {
      console.error('Error al refrescar el perfil:', error);
      return null;
    }
  }, [token]);

  const login = useCallback(async (credentials) => {
    try {
      const response = await AuthService.login(credentials);

      if (!response || !response.token || !response.usuario) {
        throw new Error('Respuesta inválida del servidor');
      }

      const userData = response.usuario;
      setToken(response.token);
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(userData));
      if (userData.id || userData.usuario_id) {
        localStorage.setItem('userId', userData.id || userData.usuario_id);
      }

      return response;
    } catch (error) {
      console.error('Error durante el login:', error);
      throw error;
    }
  }, []);

  const logout = useCallback(() => {
    olvidarPerfil();
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    navigate('/home');
  }, [navigate]);

  const register = useCallback(async (userData) => {
    try {
      if (!userData || !userData.email || !userData.password) {
        throw new Error('Datos de registro incompletos');
      }

      const response = await AuthService.register(userData);

      if (!response) {
        throw new Error('Error en el registro: No se recibió respuesta del servidor');
      }

      return response;
    } catch (error) {
      console.error('Error durante el registro:', error);
      throw new Error(error.message || 'Error en el registro. Por favor, intenta de nuevo.', { cause: error });
    }
  }, []);

  const handleGoogleLogin = useCallback(async (onSuccess) => {
    try {
      const response = await AuthService.handleGoogleCallback();
      if (response) {
        const { token: googleToken, usuario: userData } = response;
  
        if (googleToken) {
          setToken(googleToken);
          localStorage.setItem('token', googleToken);
        }
  
        if (userData) {
          setUser(userData);
          setIsAuthenticated(true);
          localStorage.setItem('user', JSON.stringify(userData));
          if (userData.usuario_id || userData.id) {
            localStorage.setItem('userId', userData.usuario_id || userData.id);
          }
        }
  
        if (onSuccess) onSuccess(); // cierra modal u otra acción tras login
      }
    } catch (error) {
      console.error('Error durante el login con Google:', error);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        token,
        loading,
        login,
        register,
        logout,
        setToken,
        refrescarUsuario,
        loginWithGoogle: AuthService.loginWithGoogle,
        handleGoogleLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export { useAuth };
