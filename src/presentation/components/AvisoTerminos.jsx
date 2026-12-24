import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { aceptarDocumento, fetchTerminosPendientes } from '@/infrastructure/services/legal.service';
import { useUsuarioId } from '@/presentation/contexts/AuthContext';
import { Button } from '@/presentation/components/common/Button';
import { CAPAS } from '@/shared/capas';
import { traducirError } from '@/shared/errores';

// quien ya tenia cuenta ve aqui los terminos nuevos; puede seguir usando la pagina mientras los lee
export default function AvisoTerminos() {
  const { t } = useTranslation();
  const usuarioId = useUsuarioId();
  const [pendientes, setPendientes] = useState({});
  const [error, setError] = useState('');
  const [ocupado, esperar] = useState(false);

  useEffect(() => {
    if (!usuarioId) return undefined;
    let vigente = true;
    fetchTerminosPendientes()
      .then((r) => vigente && setPendientes({ usuarioId, lista: r?.documentos ?? [] }))
      .catch(() => {});
    return () => { vigente = false; };
  }, [usuarioId]);

  // lo pedido con otra cuenta no vale para esta
  const documento = pendientes.usuarioId === usuarioId ? pendientes.lista?.[0] : null;
  if (!documento) return null;

  async function aceptar() {
    esperar(true);
    setError('');
    try {
      await aceptarDocumento(documento.documento_id);
      setPendientes((previos) => ({ ...previos, lista: previos.lista.slice(1) }));
    } catch (fallo) {
      setError(traducirError(fallo.message));
    } finally {
      esperar(false);
    }
  }

  return <section aria-label={t('terminos.titulo')}
    className={`fixed inset-x-4 bottom-4 mx-auto max-w-2xl rounded-lg border border-gray-200 bg-white p-4 text-secondary shadow-lg ${CAPAS.aviso}`}>
    <p className="font-medium">{t('terminos.titulo')}</p>
    <p className="mt-1 text-sm">
      <a className="underline" href={documento.ruta} target="_blank" rel="noreferrer">
        {documento.titulo} · {t('terminos.version', { version: documento.version })}
      </a>
    </p>
    {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    <div className="mt-3 flex flex-wrap gap-2">
      <Button size="sm" busy={ocupado} onClick={aceptar}>{t('terminos.aceptar')}</Button>
      <Button size="sm" variant="outline" onClick={() => setPendientes({})}>{t('terminos.luego')}</Button>
    </div>
  </section>;
}
