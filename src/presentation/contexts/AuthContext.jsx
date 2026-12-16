import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '@/infrastructure/services/auth.service';
import { guardarSesion, leerSesion, olvidarSesion } from '@/infrastructure/services/sesion';
import { ApiError } from '@/infrastructure/http';

const AuthContext = createContext();

// la sesion solo se tira cuando el servidor dice que el token no vale; un corte de red no la borra
const tokenRechazado = (error) => error instanceof ApiError && [401, 403].includes(error.status);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const inicial = leerSesion();

  const [user, setUser] = useState(inicial.usuario);
  const [token, setToken] = useState(inicial.token);
  const [loading, setLoading] = useState(Boolean(inicial.token));

  const isAuthenticated = Boolean(token && user);
  // el id de la cuenta sale de la sesion, no de una copia suelta en el navegador
  const usuarioId = user?.usuario_id ?? user?.id ?? null;

  const logout = useCallback(() => {
    olvidarSesion();
    setUser(null);
    setToken(null);
    navigate('/home');
  }, [navigate]);

  // con un token guardado se confirma contra el servidor quien es antes de pintar nada que dependa del rol
  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return undefined;
    }

    let vigente = true;
    setLoading(true);

    AuthService.getProfile()
      .then((respuesta) => {
        const datos = respuesta?.user ?? respuesta?.usuario ?? null;
        if (!vigente) return;
        if (!datos) throw new ApiError('Respuesta no válida del servidor', 0);

        setUser(datos);
        guardarSesion({ token, usuario: datos });
      })
      .catch((error) => {
        if (!vigente) return;
        // si el token caduco se cierra la sesion; si fue la red, se conserva lo ultimo conocido
        if (!tokenRechazado(error)) return;
        olvidarSesion();
        setUser(null);
        setToken(null);
      })
      .finally(() => {
        if (vigente) setLoading(false);
      });

    return () => {
      vigente = false;
    };
  }, [token]);

  // tras guardar el perfil, la cabecera tiene que mostrar los datos nuevos
  const refrescarUsuario = useCallback(async () => {
    if (!token) return null;

    try {
      const respuesta = await AuthService.getProfile();
      const datos = respuesta?.user ?? respuesta?.usuario ?? null;
      if (!datos) return null;

      setUser(datos);
      guardarSesion({ token, usuario: datos });
      return datos;
    } catch {
      return null;
    }
  }, [token]);

  const aplicarSesion = useCallback(({ token: nuevo, usuario }) => {
    guardarSesion({ token: nuevo, usuario });
    setUser(usuario ?? null);
    setToken(nuevo ?? null);
  }, []);

  const login = useCallback(
    async (credenciales) => {
      const respuesta = await AuthService.login(credenciales);
      if (!respuesta?.token || !respuesta?.usuario) throw new Error('Respuesta inválida del servidor');

      aplicarSesion(respuesta);
      return respuesta;
    },
    [aplicarSesion]
  );

  const register = useCallback(async (datos) => {
    if (!datos?.email || !datos?.password) throw new Error('Datos de registro incompletos');
    return AuthService.register(datos);
  }, []);

  // Google devuelve el token en la url y el perfil se pide con el
  const handleGoogleLogin = useCallback(
    async (alTerminar) => {
      try {
        aplicarSesion(await AuthService.handleGoogleCallback());
        alTerminar?.();
      } catch {
        olvidarSesion();
        setUser(null);
        setToken(null);
      }
    },
    [aplicarSesion]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        usuarioId,
        isAuthenticated,
        token,
        loading,
        login,
        aplicarSesion,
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
  if (!context) throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  return context;
};

// atajo para las pantallas que solo necesitan saber de quien es la cuenta
const useUsuarioId = () => useAuth().usuarioId;

export { useAuth, useUsuarioId };
