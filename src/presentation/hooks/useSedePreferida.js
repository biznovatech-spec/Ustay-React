import { useEffect, useState } from 'react';
import { leerPreferencia } from '@/infrastructure/services/geo.service';
import { useAuth } from '@/presentation/contexts/AuthContext';
import { ROLES } from '@/shared/roles';

// la sede que el estudiante guardo en su perfil; sin ella las tarjetas usan la mas cercana
export const useSedePreferida = () => {
  const { user } = useAuth();
  const estudiante = Number(user?.rol_id) === ROLES.USUARIO;
  const [sede, setSede] = useState(null);

  useEffect(() => {
    if (!estudiante) return;
    let vigente = true;
    Promise.resolve()
      .then(leerPreferencia)
      .then((r) => { if (vigente) setSede(r?.preferencia?.sede_id ?? null); })
      .catch(() => {});
    return () => { vigente = false; };
  }, [estudiante]);

  return estudiante ? sede : null;
};
