import i18n from '@/i18n';
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '@/infrastructure/services/auth.service';
import { guardarSesion, leerSesion, olvidarSesion } from '@/infrastructure/services/sesion';
import { ApiError, escucharSesionCaducada } from '@/infrastructure/http';
import Alert from '@/presentation/components/common/Alert';

const AuthContext = createContext();

// la sesion solo se tira cuando el servidor dice que el token no vale; ni un corte de red ni un permiso negado la borran
const tokenRechazado = (error) => error instanceof ApiError && error.status === 401;

const ERRORES_GOOGLE = { cuenta_no_enlazable: 'acceso.googleNoEnlazable', google_deshabilitado: 'acceso.googleDeshabilitado', cuenta_suspendida: 'errores.suspendida' };

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [aviso, setAviso] = useState('');
  // un token recien renovado no vuelve a comprobarse: la pantalla abierta se perderia
  const renovado = useRef(null);
  const inicial = leerSesion();

  const [user, setUser] = useState(inicial.usuario);
  const [token, setToken] = useState(inicial.token);
  const [loading, setLoading] = useState(Boolean(inicial.token));

  const isAuthenticated = Boolean(token && user);
  // el id de la cuenta sale de la sesion, no de una copia suelta en el navegador
  const usuarioId = user?.usuario_id ?? user?.id ?? null;

  const vaciar = useCallback(() => {
    olvidarSesion();
    setUser(null);
    setToken(null);
  }, []);

  const logout = useCallback(() => {
    // el servidor la anula aparte; si no responde, aqui se cierra igual
    AuthService.logout().catch(() => {});
    vaciar();
    navigate('/home');
  }, [navigate, vaciar]);

  // vale para cualquier pantalla: vencio, se cerro en otro lado o cambio la contrasena
  useEffect(() => escucharSesionCaducada(() => {
    vaciar();
    setAviso(t('acceso.sesionVencida'));
  }), [vaciar, t]);

  // con un token guardado se confirma contra el servidor quien es antes de pintar nada que dependa del rol
  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return undefined;
    }
    if (token === renovado.current) return undefined;

    let vigente = true;
    setLoading(true);

    AuthService.getProfile()
      .then((respuesta) => {
        const datos = respuesta?.user ?? respuesta?.usuario ?? null;
        if (!vigente) return;
        if (!datos) throw new ApiError(i18n.t('acceso.respuestaInvalida'), 0);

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

  const renovarToken = useCallback((nuevo) => {
    if (!nuevo) return;
    renovado.current = nuevo;
    guardarSesion({ token: nuevo });
    setToken(nuevo);
  }, []);

  const login = useCallback(
    async (credenciales) => {
      const respuesta = await AuthService.login(credenciales);
      if (!respuesta?.token || !respuesta?.usuario) throw new Error(i18n.t('acceso.respuestaInvalida'));

      aplicarSesion(respuesta);
      return respuesta;
    },
    [aplicarSesion]
  );

  const register = useCallback(async (datos) => {
    if (!datos?.email || !datos?.password) throw new Error(i18n.t('acceso.datosIncompletos'));
    return AuthService.register(datos);
  }, []);

  const handleGoogleLogin = useCallback(
    async (alTerminar) => {
      try {
        const sesion = await AuthService.handleGoogleCallback();
        if (!sesion) return;
        aplicarSesion(sesion);
        alTerminar?.();
      } catch (error) {
        setAviso(t(ERRORES_GOOGLE[error.message] ?? 'acceso.googleFallo'));
      }
    },
    [aplicarSesion, t]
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
        renovarToken,
        refrescarUsuario,
        loginWithGoogle: AuthService.loginWithGoogle,
        handleGoogleLogin,
      }}
    >
      {children}
      {aviso && <Alert message={aviso} type="warning" onClose={() => setAviso('')} />}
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
