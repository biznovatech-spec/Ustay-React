import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdExpandMore, MdOutlineMailOutline, MdOutlineWhatsapp } from 'react-icons/md';
import { SettingCard } from './piezas';

const PREGUNTAS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];

const Pregunta = ({ pregunta, respuesta }) => {
  const [abierta, setAbierta] = useState(false);


  return (
    <div className="border-b border-gray-200 last:border-0">
      <button
        type="button"
        onClick={() => setAbierta(!abierta)}
        aria-expanded={abierta}
        className="flex w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="font-medium text-secondary">{pregunta}</span>
        <MdExpandMore
          className={`shrink-0 text-xl text-gray-500 transition-transform ${abierta ? 'rotate-180' : ''}`}
        />
      </button>
      {abierta && <p className="pb-4 text-sm leading-relaxed text-gray-600">{respuesta}</p>}
    </div>
  );
};

export default function HelpCenter() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <SettingCard titulo={t('ayuda.titulo')} descripcion={t('ayuda.nota')}>
        {PREGUNTAS.map((clave) => (
          <Pregunta
            key={clave}
            pregunta={t(`ayuda.${clave}`)}
            respuesta={t(`ayuda.${clave.replace('p', 'r')}`)}
          />
        ))}
      </SettingCard>

      <SettingCard titulo={t('ayuda.contactoTitulo')} descripcion={t('ayuda.contactoNota')}>
{import.meta.env.DEV && <div className="my-3 flex flex-wrap gap-3 text-xs font-semibold underline"><a href="/faq" target="_blank" rel="noreferrer">Preguntas frecuentes</a><a href="/safety" target="_blank" rel="noreferrer">Seguridad</a><a href="/contact" target="_blank" rel="noreferrer">Contacto</a></div>}
        <div className="grid gap-3 sm:grid-cols-2">
          <a
            href="mailto:soporte@ustay.pe"
            className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50"
          >
            <MdOutlineMailOutline className="text-xl text-primary" />
            <span>
              <span className="block text-sm font-medium text-secondary">{t('ayuda.correo')}</span>
              <span className="block text-sm text-gray-500">soporte@ustay.pe</span>
            </span>
          </a>

          <a
            href="https://wa.me/51999888777"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 hover:bg-gray-50"
          >
            <MdOutlineWhatsapp className="text-xl text-emerald-600" />
            <span>
              <span className="block text-sm font-medium text-secondary">
                {t('ayuda.whatsapp')}
              </span>
              <span className="block text-sm text-gray-500">+51 999 888 777</span>
            </span>
          </a>
        </div>
      </SettingCard>
    </div>
  );
}
