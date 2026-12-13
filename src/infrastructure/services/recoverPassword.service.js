import { api } from '@/infrastructure/http';

export const recoverPassword = (correo_electronico) =>
  api.post('/usuario/recover-password', { correo_electronico });

export const verifyRecoveryCode = (correo_electronico, code) =>
  api.post('/usuario/verify-code', { correo_electronico, code });

export const changePassword = (correo_electronico, code, nuevaContrasena) =>
  api.post('/usuario/change-password', { correo_electronico, code, nuevaContrasena });
