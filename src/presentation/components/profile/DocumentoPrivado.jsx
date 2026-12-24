import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { abrirDocumento, esPrivado } from '@/infrastructure/services/documento.service';

// un documento privado se pide con la sesion; las direcciones antiguas se usan tal cual
function useDocumento(valor) {
  const privado = esPrivado(valor);
  const [estado, guardar] = useState({});

  useEffect(() => {
    if (!privado) return undefined;
    let vigente = true;
    let url;
    abrirDocumento(valor)
      .then((archivo) => {
        if (!vigente) return;
        url = URL.createObjectURL(archivo);
        guardar({ valor, url });
      })
      .catch(() => vigente && guardar({ valor, error: true }));
    return () => {
      vigente = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [valor, privado]);

  if (!privado) return { url: valor };
  return estado.valor === valor ? estado : {};
}

export function DocumentoPrivado({ valor, children, vacio }) {
  const { t } = useTranslation();
  const { url, error } = useDocumento(valor);
  if (url) return children(url);
  return <span className={vacio}>{t(!valor ? 'comun.sinFoto' : error ? 'documentos.error' : 'documentos.cargando')}</span>;
}
