import { olvidarPerfil } from './user.service';

// un solo sitio escribe y borra lo que la sesion deja en el navegador
const CLAVES = { token: 'token', usuario: 'user', id: 'userId' };

const idDe = (usuario) => usuario?.usuario_id ?? usuario?.id ?? '';

export const leerSesion = () => {
  try {
    const guardado = localStorage.getItem(CLAVES.usuario);
    return { token: localStorage.getItem(CLAVES.token), usuario: guardado ? JSON.parse(guardado) : null };
  } catch {
    return { token: localStorage.getItem(CLAVES.token), usuario: null };
  }
};

export const guardarSesion = ({ token, usuario }) => {
  olvidarPerfil();
  if (token) localStorage.setItem(CLAVES.token, token);
  if (usuario) {
    localStorage.setItem(CLAVES.usuario, JSON.stringify(usuario));
    localStorage.setItem(CLAVES.id, String(idDe(usuario)));
  }
};

export const olvidarSesion = () => {
  olvidarPerfil();
  Object.values(CLAVES).forEach((clave) => localStorage.removeItem(clave));
};
