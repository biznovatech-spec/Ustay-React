import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiCreditCard } from 'react-icons/fi';
import { destinoPago } from '@/infrastructure/services/pago-directo.service';

export function FichaCobro({ datos, metodo }) {
  const { t } = useTranslation();
  const yape = metodo === 'yape';
  if (!(yape ? datos?.qr : datos?.cuenta)) return null;
  const demo = yape ? datos.demo_qr : datos.demo_banco;
  return <div className="my-3 min-w-0 space-y-2">
    {demo && <p className="rounded-lg bg-amber-100 p-2 text-sm font-semibold text-amber-950">{t('cobro.demo')}</p>}
    {yape ? <div className="rounded-2xl bg-[#6b197c] p-4 text-center text-white">
      <strong className="text-xl">Yape</strong>
      <img alt={t('cobro.qr')} src={datos.qr} className="mx-auto mt-2 w-52 max-w-full rounded-xl bg-white p-2" />
    </div> : <div className="space-y-3 rounded-2xl bg-linear-to-br from-slate-800 to-blue-950 p-4 text-white shadow-sm wrap-anywhere">
      <div className="flex items-center justify-between gap-3"><strong>{datos.banco}</strong><FiCreditCard size={28} aria-hidden /></div>
      <div className="text-sm">{t('cobro.' + datos.tipo)}
        <div className="select-all font-mono text-lg tracking-wide">{datos.cuenta}</div>
      </div>
      {datos.cci && <div className="text-xs">CCI<div className="select-all font-mono text-sm">{datos.cci}</div></div>}
      <div className="font-medium">{datos.titular}</div>
    </div>}
  </div>;
}

export default function DestinoPago({ cuartoId, metodo }) {
  const { t } = useTranslation();
  const [datos, mostrar] = useState();
  const [error, avisar] = useState('');
  useEffect(() => {
    let activo = true;
    destinoPago(cuartoId, metodo).then(res => { if (activo) mostrar(res.cobro); })
      .catch(e => { if (activo) avisar(e.message); });
    return () => { activo = false; };
  }, [cuartoId, metodo]);
  if (error) return <p role="alert">{error}</p>;
  if (datos === undefined) return <p role="status">{t('directos.cargando')}</p>;
  return datos ? <>
    <FichaCobro datos={datos} metodo={metodo} />
    <p className="text-sm font-medium">{t('cobro.esperar')}</p>
  </> : <p className="text-sm">{t('cobro.sinDatos')}</p>;
}
